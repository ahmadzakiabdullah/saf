<?php

namespace App\Http\Controllers;

use App\Models\Edition;
use App\Models\Faculty;
use App\Models\GameMatch;
use App\Models\MedalTally;
use App\Models\MatchResult;
use App\Models\Participation;
use App\Models\Setting;
use App\Models\Sport;
use App\Models\User;
use App\Notifications\GeneralNotification;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MedalTallyController extends Controller
{
    /**
     * Medal tally leaderboard.
     */
    public function index(Request $request): Response
    {
        $edition = Edition::where('status', 'active')->first();

        $tallies = [];
        $sportMedals = [];

        if ($edition) {
            $tallies = MedalTally::forEdition($edition->id)
                ->with('faculty')
                ->get()
                ->sortByDesc(function ($t) {
                    // Sort: gold desc → silver desc → bronze desc → total_points desc
                    return [$t->gold, $t->silver, $t->bronze, $t->total_points];
                })
                ->values()
                ->map(fn (MedalTally $t) => [
                    'id' => $t->id,
                    'faculty_id' => $t->faculty_id,
                    'faculty_name' => $t->faculty->name,
                    'faculty_short_name' => $t->faculty->short_name,
                    'faculty_color' => $t->faculty->color,
                    'faculty_logo_url' => $t->faculty->logo_url ?? null,
                    'gold' => $t->gold,
                    'silver' => $t->silver,
                    'bronze' => $t->bronze,
                    'total_medals' => $t->total_medals,
                    'total_points' => $t->total_points,
                ]);

            // Sport-level medal breakdown
            $sportMedals = $this->getSportMedalBreakdown($edition->id);
        }

        $goldPts = (int) Setting::get('medal_gold_points', 3);
        $silverPts = (int) Setting::get('medal_silver_points', 2);
        $bronzePts = (int) Setting::get('medal_bronze_points', 1);

        return Inertia::render('Medals/Index', [
            'edition' => $edition ? [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
            ] : null,
            'tallies' => $tallies,
            'sportMedals' => $sportMedals,
            'pointSystem' => [
                'gold' => $goldPts,
                'silver' => $silverPts,
                'bronze' => $bronzePts,
            ],
        ]);
    }

    /**
     * Recalculate all medal tallies from match results.
     */
    public function recalculate(): RedirectResponse
    {
        $edition = Edition::where('status', 'active')->firstOrFail();

        $goldPts = (int) Setting::get('medal_gold_points', 3);
        $silverPts = (int) Setting::get('medal_silver_points', 2);
        $bronzePts = (int) Setting::get('medal_bronze_points', 1);

        // Collect all medals across all sports
        $facultyMedals = []; // faculty_id => ['gold' => n, 'silver' => n, 'bronze' => n]

        $sports = Sport::active()->get();

        foreach ($sports as $sport) {
            $medals = $this->determineSportMedals($edition->id, $sport->id);

            foreach ($medals as $medal) {
                $fid = $medal['faculty_id'];
                if (!isset($facultyMedals[$fid])) {
                    $facultyMedals[$fid] = ['gold' => 0, 'silver' => 0, 'bronze' => 0];
                }
                $facultyMedals[$fid][$medal['medal']]++;
            }
        }

        // Clear existing tallies for this edition
        MedalTally::where('edition_id', $edition->id)->delete();

        // Insert new tallies
        foreach ($facultyMedals as $facultyId => $counts) {
            $totalPoints = ($counts['gold'] * $goldPts) + ($counts['silver'] * $silverPts) + ($counts['bronze'] * $bronzePts);

            MedalTally::create([
                'edition_id' => $edition->id,
                'faculty_id' => $facultyId,
                'gold' => $counts['gold'],
                'silver' => $counts['silver'],
                'bronze' => $counts['bronze'],
                'total_points' => $totalPoints,
            ]);
        }

        $totalMedals = array_sum(array_map(fn ($c) => $c['gold'] + $c['silver'] + $c['bronze'], $facultyMedals));

        // Notify faculties that won medals
        $this->notifyMedalWinners($facultyMedals);

        return back()->with('success', "Medal tallies recalculated: {$totalMedals} medals across " . count($facultyMedals) . " faculties.");
    }

    /**
     * Determine medal winners for a single sport.
     * Returns array of ['faculty_id' => int, 'medal' => 'gold'|'silver'|'bronze']
     */
    private function determineSportMedals(int $editionId, int $sportId): array
    {
        $format = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->value('format');

        if (!$format) return [];

        if ($format === 'single_group') {
            return $this->determineSingleGroupMedals($editionId, $sportId);
        }

        return $this->determineTwoGroupMedals($editionId, $sportId);
    }

    /**
     * Single group: medals from league standings (all matches must be completed).
     */
    private function determineSingleGroupMedals(int $editionId, int $sportId): array
    {
        $totalGroupMatches = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('round', 'group')
            ->count();

        $completedGroupMatches = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('round', 'group')
            ->where('status', 'completed')
            ->count();

        if ($totalGroupMatches === 0 || $totalGroupMatches !== $completedGroupMatches) {
            return [];
        }

        // Reuse standings calculation from MatchController
        $controller = app(MatchController::class);
        $standingsData = $controller->calculateStandingsPublic($editionId, $sportId);
        $groups = $standingsData['groups'];

        $medals = [];
        foreach ($groups as $rows) {
            foreach ($rows as $idx => $row) {
                $medal = match ($idx) {
                    0 => 'gold',
                    1 => 'silver',
                    2 => 'bronze',
                    default => null,
                };
                if ($medal) {
                    $medals[] = ['faculty_id' => $row['faculty_id'], 'medal' => $medal];
                }
            }
        }

        return $medals;
    }

    /**
     * Two group: medals from knockout results (final + 3rd place).
     */
    private function determineTwoGroupMedals(int $editionId, int $sportId): array
    {
        $medals = [];

        // Final match determines Gold & Silver
        $final = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('round', 'final')
            ->where('status', 'completed')
            ->with('result')
            ->first();

        if ($final && $final->result) {
            if ($final->result->winner_faculty_id) {
                $medals[] = ['faculty_id' => $final->result->winner_faculty_id, 'medal' => 'gold'];
                $loserId = $final->result->winner_faculty_id === $final->faculty_a_id
                    ? $final->faculty_b_id
                    : $final->faculty_a_id;
                if ($loserId) {
                    $medals[] = ['faculty_id' => $loserId, 'medal' => 'silver'];
                }
            }
        }

        // 3rd place match determines Bronze
        $thirdPlace = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('round', 'third_place')
            ->where('status', 'completed')
            ->with('result')
            ->first();

        if ($thirdPlace && $thirdPlace->result && $thirdPlace->result->winner_faculty_id) {
            $medals[] = ['faculty_id' => $thirdPlace->result->winner_faculty_id, 'medal' => 'bronze'];
        }

        return $medals;
    }

    /**
     * Export Medal Tally as PDF.
     */
    public function exportPdf(Request $request)
    {
        $edition = Edition::where('status', 'active')->firstOrFail();

        $tallies = MedalTally::forEdition($edition->id)
            ->with('faculty')
            ->get()
            ->sortByDesc(function ($t) {
                return [$t->gold, $t->silver, $t->bronze, $t->total_points];
            })
            ->values();

        $sportMedals = $this->getSportMedalBreakdown($edition->id);

        $goldPts = (int) Setting::get('medal_gold_points', 3);
        $silverPts = (int) Setting::get('medal_silver_points', 2);
        $bronzePts = (int) Setting::get('medal_bronze_points', 1);
        $pointSystem = ['gold' => $goldPts, 'silver' => $silverPts, 'bronze' => $bronzePts];

        $logo = $this->getLogoBase64($edition->logo);
        $editionLogo = $logo;

        $title = "Pungutan Pingat - {$edition->name}";

        $pdf = Pdf::loadView('pdf.medal-tally', compact(
            'tallies', 'sportMedals', 'edition', 'pointSystem',
            'title', 'logo', 'editionLogo'
        ));

        $pdf->setPaper('A4', 'portrait');

        $filename = str()->slug("medal-tally-{$edition->name}") . '.pdf';

        if ($request->query('preview')) {
            return $pdf->stream($filename);
        }

        return $pdf->download($filename);
    }

    /**
     * Convert a storage logo path to base64 data URI for DomPDF.
     */
    private function getLogoBase64(?string $logoPath): ?string
    {
        if (!$logoPath) return null;

        $fullPath = storage_path("app/public/{$logoPath}");
        if (!file_exists($fullPath)) return null;

        $mime = mime_content_type($fullPath);
        $data = base64_encode(file_get_contents($fullPath));

        return "data:{$mime};base64,{$data}";
    }

    /**
     * Public accessor for getSportMedalBreakdown (used by ScoreboardController).
     */
    public function getSportMedalBreakdownPublic(int $editionId): array
    {
        return $this->getSportMedalBreakdown($editionId);
    }

    /**
     * Get per-sport medal breakdown for display.
     */
    private function getSportMedalBreakdown(int $editionId): array
    {
        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();
        $breakdown = [];

        foreach ($sports as $sport) {
            $medals = $this->determineSportMedals($editionId, $sport->id);
            if (empty($medals)) continue;

            $sportEntry = [
                'sport_id' => $sport->id,
                'sport_name' => $sport->name,
                'sport_icon' => $sport->icon,
                'sport_category' => $sport->category,
                'sport_category_label' => $sport->category_label,
                'medals' => [],
            ];

            foreach ($medals as $m) {
                $faculty = Faculty::find($m['faculty_id']);
                $sportEntry['medals'][] = [
                    'faculty_id' => $m['faculty_id'],
                    'faculty_name' => $faculty?->name ?? 'Unknown',
                    'faculty_short_name' => $faculty?->short_name ?? '???',
                    'faculty_color' => $faculty?->color ?? '#666',
                    'medal' => $m['medal'],
                ];
            }

            $breakdown[] = $sportEntry;
        }

        return $breakdown;
    }

    /**
     * Notify faculty managers/deans about medal tally results.
     */
    private function notifyMedalWinners(array $facultyMedals): void
    {
        foreach ($facultyMedals as $facultyId => $counts) {
            $faculty = Faculty::find($facultyId);
            if (!$faculty) continue;

            $parts = [];
            if ($counts['gold'] > 0) $parts[] = "{$counts['gold']} Emas";
            if ($counts['silver'] > 0) $parts[] = "{$counts['silver']} Perak";
            if ($counts['bronze'] > 0) $parts[] = "{$counts['bronze']} Gangsa";

            $title = "Pungutan Pingat Dikemaskini";
            $body = "{$faculty->short_name}: " . implode(', ', $parts);

            $users = User::where('status', 'active')
                ->where('faculty_id', $facultyId)
                ->whereHas('roles', fn ($q) => $q->whereIn('name', ['faculty-manager', 'faculty-dean']))
                ->get();

            foreach ($users as $user) {
                $user->notify(new GeneralNotification($title, $body, 'success', route('medals.index')));
            }
        }
    }
}
