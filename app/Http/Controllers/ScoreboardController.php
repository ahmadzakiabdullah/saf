<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Athlete;
use App\Models\Edition;
use App\Models\Faculty;
use App\Models\GameMatch;
use App\Models\MedalTally;
use App\Models\Official;
use App\Models\Participation;
use App\Models\Setting;
use App\Models\Sport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScoreboardController extends Controller
{
    public function home(): Response
    {
        $edition = Edition::where('status', 'active')->first();

        $tallies = [];
        $liveMatches = [];
        $recentResults = [];
        $stats = ['sports' => 0, 'matches' => 0, 'faculties' => 0, 'medals' => 0];
        $upcomingMatches = [];
        $announcements = [];

        // Public announcements (latest 3)
        $announcements = Announcement::active()
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->limit(3)
            ->get()
            ->map(fn (Announcement $a) => [
                'id' => $a->id,
                'title' => $a->title,
                'body' => $a->body,
                'priority' => $a->priority,
                'is_pinned' => $a->is_pinned,
                'published_at' => $a->published_at?->diffForHumans(),
            ]);

        if ($edition) {
            $totalSports = Sport::active()->count();
            $totalMatches = GameMatch::where('edition_id', $edition->id)->count();
            $completedMatches = GameMatch::where('edition_id', $edition->id)->where('status', 'completed')->count();
            $totalFaculties = Faculty::active()->count();
            $totalMedals = MedalTally::forEdition($edition->id)->sum('gold')
                + MedalTally::forEdition($edition->id)->sum('silver')
                + MedalTally::forEdition($edition->id)->sum('bronze');

            $stats = [
                'sports' => $totalSports,
                'matches' => $totalMatches,
                'completed_matches' => $completedMatches,
                'faculties' => $totalFaculties,
                'medals' => $totalMedals,
            ];

            // Top 5 medal tally
            $tallies = MedalTally::forEdition($edition->id)
                ->with('faculty')
                ->get()
                ->sortByDesc(fn (MedalTally $t) => [$t->gold, $t->silver, $t->bronze, $t->total_points])
                ->values()
                ->take(5)
                ->map(fn (MedalTally $t) => [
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

            // Live matches
            $liveMatches = GameMatch::where('edition_id', $edition->id)
                ->where('status', 'live')
                ->with(['sport', 'facultyA', 'facultyB', 'result'])
                ->orderBy('match_date')
                ->orderBy('match_time')
                ->limit(5)
                ->get()
                ->map(fn ($m) => [
                    'sport_name' => $m->sport->name,
                    'sport_icon' => $m->sport->icon,
                    'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                    'faculty_a_color' => $m->facultyA?->color,
                    'faculty_a_logo' => $m->facultyA?->logo_url,
                    'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                    'faculty_b_color' => $m->facultyB?->color,
                    'faculty_b_logo' => $m->facultyB?->logo_url,
                    'score_a' => $m->result?->faculty_a_score,
                    'score_b' => $m->result?->faculty_b_score,
                    'round' => ucfirst(str_replace('_', ' ', $m->round)),
                    'venue' => $m->venue,
                ]);

            // Recent results (5)
            $recentResults = GameMatch::where('edition_id', $edition->id)
                ->where('status', 'completed')
                ->with(['sport', 'facultyA', 'facultyB', 'result'])
                ->orderByDesc('updated_at')
                ->limit(5)
                ->get()
                ->map(fn ($m) => [
                    'sport_name' => $m->sport->name,
                    'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                    'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                    'score_a' => $m->result?->faculty_a_score,
                    'score_b' => $m->result?->faculty_b_score,
                    'winner_name' => $m->result?->winner_faculty_id
                        ? ($m->result->winner_faculty_id === $m->faculty_a_id ? $m->facultyA?->short_name : $m->facultyB?->short_name)
                        : null,
                    'round' => ucfirst(str_replace('_', ' ', $m->round)),
                    'date' => $m->match_date?->format('d M'),
                ]);

            // Upcoming scheduled matches (next 5)
            $upcomingMatches = GameMatch::where('edition_id', $edition->id)
                ->where('status', 'scheduled')
                ->where('match_date', '>=', now()->toDateString())
                ->with(['sport', 'facultyA', 'facultyB'])
                ->orderBy('match_date')
                ->orderBy('match_time')
                ->limit(5)
                ->get()
                ->map(fn ($m) => [
                    'sport_name' => $m->sport->name,
                    'sport_icon' => $m->sport->icon,
                    'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                    'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                    'date' => $m->match_date?->format('d M'),
                    'time' => $m->match_time ? \Carbon\Carbon::parse($m->match_time)->format('H:i') : null,
                    'venue' => $m->venue,
                ]);
        }

        return Inertia::render('Public/Home', [
            'edition' => $edition ? [
                'name' => $edition->name,
                'year' => $edition->year,
            ] : null,
            'stats' => $stats,
            'tallies' => $tallies,
            'liveMatches' => $liveMatches,
            'recentResults' => $recentResults,
            'upcomingMatches' => $upcomingMatches,
            'announcements' => $announcements,
        ]);
    }

    public function index(): Response
    {
        $edition = Edition::where('status', 'active')->first();

        $tallies = [];
        $sportMedals = [];
        $liveMatches = [];
        $recentResults = [];
        $sports = [];

        if ($edition) {
            $tallies = MedalTally::forEdition($edition->id)
                ->with('faculty')
                ->get()
                ->sortByDesc(fn (MedalTally $t) => [$t->gold, $t->silver, $t->bronze, $t->total_points])
                ->values()
                ->map(fn (MedalTally $t) => [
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

            // Live / in-progress matches
            $liveMatches = GameMatch::where('edition_id', $edition->id)
                ->where('status', 'live')
                ->with(['sport', 'facultyA', 'facultyB', 'result'])
                ->orderBy('match_date')
                ->orderBy('match_time')
                ->limit(10)
                ->get()
                ->map(fn ($m) => [
                    'sport_name' => $m->sport->name,
                    'sport_category' => $m->sport->category_label ?? $m->sport->category,
                    'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                    'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                    'score_a' => $m->result?->faculty_a_score,
                    'score_b' => $m->result?->faculty_b_score,
                    'round' => ucfirst(str_replace('_', ' ', $m->round)),
                    'venue' => $m->venue,
                ]);

            // Recent completed results
            $recentResults = GameMatch::where('edition_id', $edition->id)
                ->where('status', 'completed')
                ->with(['sport', 'facultyA', 'facultyB', 'result'])
                ->orderByDesc('updated_at')
                ->limit(10)
                ->get()
                ->map(fn ($m) => [
                    'sport_name' => $m->sport->name,
                    'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                    'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                    'score_a' => $m->result?->faculty_a_score,
                    'score_b' => $m->result?->faculty_b_score,
                    'winner' => $m->result?->winner_faculty_id,
                    'winner_name' => $m->result?->winner_faculty_id
                        ? ($m->result->winner_faculty_id === $m->faculty_a_id ? $m->facultyA?->short_name : $m->facultyB?->short_name)
                        : null,
                    'round' => ucfirst(str_replace('_', ' ', $m->round)),
                    'date' => $m->match_date?->format('d M'),
                ]);

            // Sport list with match progress
            $sports = Sport::active()->orderBy('phase')->orderBy('name')->get()->map(function ($sport) use ($edition) {
                $total = GameMatch::where('edition_id', $edition->id)->where('sport_id', $sport->id)->count();
                $completed = GameMatch::where('edition_id', $edition->id)->where('sport_id', $sport->id)->where('status', 'completed')->count();
                return [
                    'name' => $sport->name,
                    'category' => $sport->category_label ?? $sport->category,
                    'icon' => $sport->icon,
                    'total_matches' => $total,
                    'completed_matches' => $completed,
                ];
            });

            // Get sport medal breakdown
            $medalController = app(MedalTallyController::class);
            $sportMedals = $medalController->getSportMedalBreakdownPublic($edition->id);
        }

        $goldPts = (int) Setting::get('medal_gold_points', 3);
        $silverPts = (int) Setting::get('medal_silver_points', 2);
        $bronzePts = (int) Setting::get('medal_bronze_points', 1);

        return Inertia::render('Scoreboard', [
            'edition' => $edition ? [
                'name' => $edition->name,
                'year' => $edition->year,
            ] : null,
            'tallies' => $tallies,
            'sportMedals' => $sportMedals,
            'liveMatches' => $liveMatches,
            'recentResults' => $recentResults,
            'sports' => $sports,
            'pointSystem' => [
                'gold' => $goldPts,
                'silver' => $silverPts,
                'bronze' => $bronzePts,
            ],
        ]);
    }

    public function results(Request $request): Response
    {
        $edition = Edition::where('status', 'active')->first();
        $sportSlug = $request->input('sport');

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();

        $resolvedSport = null;
        if ($sportSlug) {
            $resolvedSport = $sports->first(fn (Sport $s) => $s->slug === $sportSlug)
                ?? $sports->firstWhere('id', (int) $sportSlug);
        }
        $sportId = $resolvedSport?->id;

        // ── Per-sport league summaries ──────────────────────────
        $leagues = [];
        if ($edition) {
            $participationCounts = Participation::where('edition_id', $edition->id)
                ->where('status', 'approved')
                ->selectRaw('sport_id, COUNT(*) as team_count')
                ->groupBy('sport_id')
                ->pluck('team_count', 'sport_id');

            $matchStats = GameMatch::where('edition_id', $edition->id)
                ->selectRaw('sport_id, COUNT(*) as total, SUM(status = "completed") as completed')
                ->groupBy('sport_id')
                ->get()
                ->keyBy('sport_id');

            foreach ($sports as $sport) {
                $teamCount = $participationCounts[$sport->id] ?? 0;
                $stats = $matchStats[$sport->id] ?? null;
                $total = (int) ($stats->total ?? 0);
                $completed = (int) ($stats->completed ?? 0);

                $leagues[] = [
                    'id' => $sport->id,
                    'slug' => $sport->slug,
                    'name' => $sport->name,
                    'icon' => $sport->icon,
                    'category' => $sport->category,
                    'category_label' => $sport->category_label,
                    'team_count' => $teamCount,
                    'matches_total' => $total,
                    'matches_completed' => $completed,
                    'has_schedule' => $total > 0,
                ];
            }
        }

        // ── Selected sport detail data ──────────────────────────
        $selectedSport = null;
        $matches = collect();
        $standings = [];
        $leagueCompleted = false;

        if ($edition && $sportId) {
            $selectedSport = $resolvedSport;

            $matches = GameMatch::query()
                ->with(['sport', 'facultyA', 'facultyB', 'result', 'edition'])
                ->forEdition($edition->id)
                ->forSport($sportId)
                ->orderByRaw("FIELD(status, 'live', 'completed', 'scheduled', 'postponed', 'cancelled')")
                ->orderBy('match_date')
                ->orderBy('match_time')
                ->get()
                ->map(fn (GameMatch $m) => [
                    'id' => $m->id,
                    'sport' => $m->sport ? [
                        'id' => $m->sport->id,
                        'name' => $m->sport->name,
                        'icon' => $m->sport->icon,
                        'category' => $m->sport->category,
                    ] : null,
                    'format' => $m->format,
                    'format_label' => $m->format_label,
                    'round' => $m->round,
                    'round_label' => $m->round_label,
                    'group_name' => $m->group_name,
                    'match_number' => $m->match_number,
                    'faculty_a' => $m->facultyA ? [
                        'id' => $m->facultyA->id,
                        'name' => $m->facultyA->name,
                        'short_name' => $m->facultyA->short_name,
                        'color' => $m->facultyA->color,
                        'logo_url' => $m->facultyA->logo_url,
                    ] : null,
                    'faculty_b' => $m->facultyB ? [
                        'id' => $m->facultyB->id,
                        'name' => $m->facultyB->name,
                        'short_name' => $m->facultyB->short_name,
                        'color' => $m->facultyB->color,
                        'logo_url' => $m->facultyB->logo_url,
                    ] : null,
                    'match_date' => $m->match_date?->format('d M Y'),
                    'match_time' => $m->match_time ? \Carbon\Carbon::parse($m->match_time)->format('H:i') : null,
                    'venue' => $m->venue,
                    'status' => $m->status,
                    'status_label' => $m->status_label,
                    'result' => $m->result ? [
                        'faculty_a_score' => $m->result->faculty_a_score,
                        'faculty_b_score' => $m->result->faculty_b_score,
                        'winner_faculty_id' => $m->result->winner_faculty_id,
                        'is_draw' => $m->result->is_draw,
                        'extra_data' => $m->result->extra_data,
                    ] : null,
                ]);

            $standingsData = app(MatchController::class)->calculateStandingsPublic($edition->id, $sportId);
            $standings = $standingsData['groups'];
            $leagueCompleted = $standingsData['league_completed'];
        }

        return Inertia::render('Public/Results', [
            'edition' => $edition ? [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
            ] : null,
            'leagues' => $leagues,
            'selectedSport' => $selectedSport ? [
                'id' => $selectedSport->id,
                'slug' => $selectedSport->slug,
                'name' => $selectedSport->name,
                'icon' => $selectedSport->icon,
                'category' => $selectedSport->category,
                'category_label' => $selectedSport->category_label,
            ] : null,
            'matches' => $matches,
            'standings' => $standings,
            'leagueCompleted' => $leagueCompleted,
            'filters' => [
                'sport' => $resolvedSport?->slug ?? $sportSlug,
            ],
        ]);
    }

    // ─── Public Lookup ───────────────────────────────────

    public function lookup(Request $request): Response
    {
        $edition = Edition::where('status', 'active')->first();
        $query = trim($request->input('q', ''));
        $person = null;
        $sports = [];
        $matches = [];

        if ($edition && mb_strlen($query) >= 3) {
            // Search athletes by matric_no or ic_number
            $athlete = Athlete::query()
                ->whereHas('participation', fn ($p) => $p->where('edition_id', $edition->id))
                ->where(function ($q) use ($query) {
                    $q->where('matric_no', $query)
                      ->orWhere('ic_number', $query);
                })
                ->with(['participation.sport', 'participation.faculty'])
                ->first();

            // Search officials by ic_number
            $official = null;
            if (!$athlete) {
                $official = Official::query()
                    ->whereHas('participation', fn ($p) => $p->where('edition_id', $edition->id))
                    ->where('ic_number', $query)
                    ->with(['participation.sport', 'participation.faculty'])
                    ->first();
            }

            $foundPerson = $athlete ?? $official;

            if ($foundPerson) {
                $isAthlete = $foundPerson instanceof Athlete;
                $facultyId = $foundPerson->participation->faculty_id;
                $faculty = $foundPerson->participation->faculty;

                $person = [
                    'name' => $foundPerson->name,
                    'role' => $isAthlete ? 'Athlete' : 'Official (' . $foundPerson->position . ')',
                    'faculty' => [
                        'name' => $faculty->name,
                        'short_name' => $faculty->short_name,
                        'color' => $faculty->color,
                        'logo_url' => $faculty->logo_url,
                    ],
                ];

                // Get all participations for this person in the active edition
                if ($isAthlete) {
                    $participations = Athlete::query()
                        ->where(function ($q) use ($foundPerson) {
                            $q->where('matric_no', $foundPerson->matric_no)
                              ->orWhere('ic_number', $foundPerson->ic_number);
                        })
                        ->whereHas('participation', fn ($p) => $p->where('edition_id', $edition->id))
                        ->with(['participation.sport', 'participation.faculty'])
                        ->get();
                } else {
                    $participations = Official::query()
                        ->where('ic_number', $foundPerson->ic_number)
                        ->whereHas('participation', fn ($p) => $p->where('edition_id', $edition->id))
                        ->with(['participation.sport', 'participation.faculty'])
                        ->get();
                }

                foreach ($participations as $entry) {
                    $p = $entry->participation;
                    $sports[] = [
                        'sport_name' => $p->sport->name,
                        'sport_icon' => $p->sport->icon,
                        'sport_category' => $p->sport->category_label,
                        'faculty_short_name' => $p->faculty->short_name,
                        'status' => $p->status,
                        'status_label' => $p->status_label,
                        'role' => $isAthlete ? ($entry->status_label ?? 'Athlete') : 'Official (' . $entry->position . ')',
                    ];
                }

                // Get matches for this faculty in active edition
                $matches = GameMatch::query()
                    ->with(['sport', 'facultyA', 'facultyB', 'result'])
                    ->where('edition_id', $edition->id)
                    ->where(function ($q) use ($facultyId) {
                        $q->where('faculty_a_id', $facultyId)
                          ->orWhere('faculty_b_id', $facultyId);
                    })
                    ->whereIn('sport_id', $participations->pluck('participation.sport_id')->unique())
                    ->orderByRaw("FIELD(status, 'live', 'scheduled', 'completed', 'postponed', 'cancelled')")
                    ->orderBy('match_date')
                    ->orderBy('match_time')
                    ->limit(30)
                    ->get()
                    ->map(fn (GameMatch $m) => [
                        'id' => $m->id,
                        'sport_name' => $m->sport->name,
                        'sport_icon' => $m->sport->icon,
                        'round_label' => $m->round_label,
                        'group_name' => $m->group_name,
                        'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                        'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                        'faculty_a_id' => $m->faculty_a_id,
                        'faculty_b_id' => $m->faculty_b_id,
                        'my_faculty_id' => $facultyId,
                        'match_date' => $m->match_date?->format('d M Y'),
                        'match_time' => $m->match_time ? \Carbon\Carbon::parse($m->match_time)->format('H:i') : null,
                        'venue' => $m->venue,
                        'status' => $m->status,
                        'status_label' => $m->status_label,
                        'score_a' => $m->result?->faculty_a_score,
                        'score_b' => $m->result?->faculty_b_score,
                        'winner_faculty_id' => $m->result?->winner_faculty_id,
                        'is_draw' => $m->result?->is_draw,
                    ]);
            }
        }

        return Inertia::render('Public/Lookup', [
            'edition' => $edition ? [
                'name' => $edition->name,
                'year' => $edition->year,
            ] : null,
            'query' => $query,
            'person' => $person,
            'sports' => $sports,
            'matches' => $matches,
        ]);
    }
}
