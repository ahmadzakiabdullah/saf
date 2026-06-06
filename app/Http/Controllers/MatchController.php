<?php

namespace App\Http\Controllers;

use App\Models\Athlete;
use App\Models\Edition;
use App\Models\Faculty;
use App\Models\GameMatch;
use App\Models\MatchResult;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\User;
use App\Notifications\GeneralNotification;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MatchController extends Controller
{
    /**
     * Sport-centric match dashboard.
     *
     * - No sport selected → grid of sport "league" cards with summary stats.
     * - Sport selected    → that sport's full match schedule, standings, etc.
     */
    public function index(Request $request): Response
    {
        $edition = Edition::where('status', 'active')->first();
        $sportSlug = $request->input('sport');

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();

        // Resolve sport by slug (e.g. 'badminton-male') or fallback to ID for backward compat
        $resolvedSport = null;
        if ($sportSlug) {
            $resolvedSport = $sports->first(fn (Sport $s) => $s->slug === $sportSlug)
                ?? $sports->firstWhere('id', (int) $sportSlug);
        }
        $sportId = $resolvedSport?->id;

        // ── Per-sport league summaries (always provided) ────────
        $leagues = [];
        if ($edition) {
            $participationCounts = Participation::where('edition_id', $edition->id)
                ->where('status', 'approved')
                ->selectRaw('sport_id, COUNT(*) as team_count')
                ->groupBy('sport_id')
                ->pluck('team_count', 'sport_id');

            $matchStats = GameMatch::where('edition_id', $edition->id)
                ->selectRaw('sport_id, COUNT(*) as total, SUM(status = "completed") as completed, SUM(status = "live") as live, SUM(status = "scheduled") as scheduled')
                ->groupBy('sport_id')
                ->get()
                ->keyBy('sport_id');

            foreach ($sports as $sport) {
                $teamCount = $participationCounts[$sport->id] ?? 0;
                $stats = $matchStats[$sport->id] ?? null;

                $leagues[] = [
                    'id' => $sport->id,
                    'slug' => $sport->slug,
                    'name' => $sport->name,
                    'icon' => $sport->icon,
                    'category' => $sport->category,
                    'category_label' => $sport->category_label,
                    'venue' => $sport->venue,
                    'phase' => $sport->phase,
                    'team_count' => $teamCount,
                    'format' => $teamCount <= 5 ? 'single_group' : 'two_group',
                    'format_label' => $teamCount <= 5 ? 'Single Group' : 'Two Groups + Knockout',
                    'matches_total' => (int) ($stats->total ?? 0),
                    'matches_completed' => (int) ($stats->completed ?? 0),
                    'matches_live' => (int) ($stats->live ?? 0),
                    'matches_scheduled' => (int) ($stats->scheduled ?? 0),
                    'has_schedule' => (int) ($stats->total ?? 0) > 0,
                ];
            }
        }

        // ── Selected sport detail data ──────────────────────────
        $selectedSport = null;
        $matches = collect();
        $standings = [];
        $leagueCompleted = false;
        $groups = collect();
        $sportFaculties = [];
        $drawComplete = false;

        if ($edition && $sportId) {
            $selectedSport = $resolvedSport;

            $round = $request->input('round');
            $group = $request->input('group');
            $status = $request->input('status');
            $search = $request->input('search');

            $matchesQuery = GameMatch::query()
                ->with(['sport', 'facultyA', 'facultyB', 'result', 'edition'])
                ->forEdition($edition->id)
                ->forSport($sportId);

            if ($round) $matchesQuery->forRound($round);
            if ($group) $matchesQuery->forGroup($group);
            if ($status) $matchesQuery->status($status);
            if ($search) $matchesQuery->search($search);

            $matches = $matchesQuery
                ->orderBy('match_date')
                ->orderBy('match_time')
                ->orderBy('match_number')
                ->get()
                ->map(fn (GameMatch $m) => $this->formatMatch($m));

            // Group standings
            $standingsData = $this->calculateStandings($edition->id, (int) $sportId);
            $standings = $standingsData['groups'];
            $leagueCompleted = $standingsData['league_completed'];

            // Unique groups for filter
            $groups = GameMatch::forEdition($edition->id)
                ->forSport($sportId)
                ->whereNotNull('group_name')
                ->where('round', 'group')
                ->distinct()
                ->pluck('group_name')
                ->sort()
                ->values();

            // Participating faculties for this sport (with draw data)
            $participations = Participation::where('edition_id', $edition->id)
                ->where('sport_id', $sportId)
                ->where('status', 'approved')
                ->with('faculty')
                ->orderBy('draw_position')
                ->get();

            $sportFaculties = $participations->map(fn (Participation $p) => [
                    'id' => $p->faculty->id,
                    'name' => $p->faculty->name,
                    'short_name' => $p->faculty->short_name,
                    'color' => $p->faculty->color,
                    'logo_url' => $p->faculty->logo_url ?? null,
                    'group_name' => $p->group_name,
                    'draw_position' => $p->draw_position,
                ])
                ->values();

            $drawComplete = $participations->count() > 0
                && $participations->whereNotNull('draw_position')->count() === $participations->count();
        }

        return Inertia::render('Matches/Index', [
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
                'venue' => $selectedSport->venue,
            ] : null,
            'matches' => $matches,
            'standings' => $standings,
            'leagueCompleted' => $leagueCompleted,
            'groups' => $groups,
            'sportFaculties' => $sportFaculties,
            'drawComplete' => $drawComplete,
            'sports' => $sports->map(fn (Sport $s) => [
                'id' => $s->id,
                'slug' => $s->slug,
                'name' => $s->name,
                'icon' => $s->icon,
                'category' => $s->category,
                'category_label' => $s->category_label,
            ]),
            'filters' => [
                'sport' => $resolvedSport?->slug ?? $sportSlug,
                'round' => $request->input('round'),
                'group' => $request->input('group'),
                'status' => $request->input('status'),
                'search' => $request->input('search'),
            ],
        ]);
    }

    /**
     * Show create match form.
     */
    public function create(Request $request): Response
    {
        $edition = Edition::where('status', 'active')->first();
        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();
        $faculties = Faculty::active()->orderBy('name')->get();

        return Inertia::render('Matches/Create', [
            'edition' => $edition ? [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
            ] : null,
            'sports' => $sports->map(fn (Sport $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'icon' => $s->icon,
                'category' => $s->category,
                'category_label' => $s->category_label,
            ]),
            'faculties' => $faculties->map(fn (Faculty $f) => [
                'id' => $f->id,
                'name' => $f->name,
                'short_name' => $f->short_name,
                'color' => $f->color,
            ]),
        ]);
    }

    /**
     * Store a new match.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'edition_id' => 'required|exists:editions,id',
            'sport_id' => 'required|exists:sports,id',
            'format' => 'required|in:single_group,two_group',
            'round' => 'required|in:group,semi_final,final,third_place',
            'group_name' => 'nullable|string|max:10',
            'match_number' => 'nullable|integer|min:1',
            'faculty_a_id' => 'nullable|exists:faculties,id',
            'faculty_b_id' => 'nullable|exists:faculties,id|different:faculty_a_id',
            'match_date' => 'nullable|date',
            'match_time' => 'nullable|date_format:H:i',
            'venue' => 'nullable|string|max:255',
            'court' => 'nullable|string|max:100',
            'referee' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        GameMatch::create($validated);

        return redirect()->route('matches.index')
            ->with('success', 'Match created successfully.');
    }

    /**
     * Show edit match form.
     */
    public function edit(GameMatch $match): Response
    {
        $match->load(['sport', 'facultyA', 'facultyB', 'edition', 'result']);

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();
        $faculties = Faculty::active()->orderBy('name')->get();

        return Inertia::render('Matches/Edit', [
            'match' => $this->formatMatch($match),
            'sports' => $sports->map(fn (Sport $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'icon' => $s->icon,
                'category' => $s->category,
                'category_label' => $s->category_label,
            ]),
            'faculties' => $faculties->map(fn (Faculty $f) => [
                'id' => $f->id,
                'name' => $f->name,
                'short_name' => $f->short_name,
                'color' => $f->color,
            ]),
        ]);
    }

    /**
     * Update an existing match.
     */
    public function update(Request $request, GameMatch $match): RedirectResponse
    {
        $validated = $request->validate([
            'sport_id' => 'required|exists:sports,id',
            'format' => 'required|in:single_group,two_group',
            'round' => 'required|in:group,semi_final,final,third_place',
            'group_name' => 'nullable|string|max:10',
            'match_number' => 'nullable|integer|min:1',
            'faculty_a_id' => 'nullable|exists:faculties,id',
            'faculty_b_id' => 'nullable|exists:faculties,id|different:faculty_a_id',
            'match_date' => 'nullable|date',
            'match_time' => 'nullable|date_format:H:i',
            'venue' => 'nullable|string|max:255',
            'court' => 'nullable|string|max:100',
            'status' => 'required|in:scheduled,live,completed,postponed,cancelled',
            'referee' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $match->update($validated);

        return redirect()->route('matches.index')
            ->with('success', 'Match updated successfully.');
    }

    /**
     * Delete a match.
     */
    public function destroy(GameMatch $match): RedirectResponse
    {
        $match->delete();

        return back()->with('success', 'Match deleted successfully.');
    }

    /**
     * Record or update a match result.
     */
    public function storeResult(Request $request, GameMatch $match): RedirectResponse
    {
        $validated = $request->validate([
            'faculty_a_score' => 'required|integer|min:0',
            'faculty_b_score' => 'required|integer|min:0',
            'extra_data' => 'nullable|array',
            'extra_data.scorers' => 'nullable|array',
            'extra_data.scorers.*.athlete_id' => 'required|integer|exists:athletes,id',
            'extra_data.scorers.*.name' => 'required|string|max:255',
            'extra_data.scorers.*.faculty_id' => 'required|integer|exists:faculties,id',
            'extra_data.scorers.*.minute' => 'nullable|integer|min:1|max:200',
        ]);

        $isDraw = $validated['faculty_a_score'] === $validated['faculty_b_score'];
        $winnerId = null;

        if (!$isDraw) {
            $winnerId = $validated['faculty_a_score'] > $validated['faculty_b_score']
                ? $match->faculty_a_id
                : $match->faculty_b_id;
        }

        MatchResult::updateOrCreate(
            ['match_id' => $match->id],
            [
                'faculty_a_score' => $validated['faculty_a_score'],
                'faculty_b_score' => $validated['faculty_b_score'],
                'winner_faculty_id' => $winnerId,
                'is_draw' => $isDraw,
                'extra_data' => $validated['extra_data'] ?? null,
                'recorded_by' => $request->user()->id,
            ]
        );

        // Mark match as completed
        $match->update(['status' => 'completed']);

        // Auto-advance: fill knockout brackets when group/semi matches complete
        $this->autoAdvanceKnockout($match);

        // Notify faculty managers about the match result
        $this->notifyMatchResult($match);

        return back()->with('success', 'Result recorded successfully.');
    }

    /**
     * Export results & standings as PDF for a sport.
     */
    public function exportResults(Request $request)
    {
        $edition = Edition::where('status', 'active')->firstOrFail();
        $sportSlug = $request->input('sport');

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();
        $sport = $sports->first(fn (Sport $s) => $s->slug === $sportSlug)
            ?? $sports->firstWhere('id', (int) $sportSlug);

        if (!$sport) {
            return back()->with('error', 'Sport not found.');
        }

        $matches = GameMatch::query()
            ->with(['sport', 'facultyA', 'facultyB', 'result', 'edition'])
            ->forEdition($edition->id)
            ->forSport($sport->id)
            ->orderBy('match_date')
            ->orderBy('match_time')
            ->orderBy('match_number')
            ->get();

        $standingsData = $this->calculateStandings($edition->id, $sport->id);
        $standingGroups = $standingsData['groups'];
        $leagueCompleted = $standingsData['league_completed'];
        $format = $standingsData['format'];

        $teamCount = Participation::where('edition_id', $edition->id)
            ->where('sport_id', $sport->id)
            ->where('status', 'approved')
            ->count();

        $categoryLabel = match ($sport->category) {
            'male' => 'Male',
            'female' => 'Female',
            'mixed' => 'Mixed',
            default => ucfirst($sport->category),
        };

        $formatLabel = match ($format) {
            'single_group' => 'Single Group League',
            'two_group' => 'Two Group + Knockout',
            default => ucfirst(str_replace('_', ' ', $format)),
        };

        $editionLogoBase64 = $this->getLogoBase64($edition->logo);
        $sportLogoBase64 = $editionLogoBase64; // Reuse edition logo on left

        $title = "{$sport->name} ({$categoryLabel}) — Results & Standings";

        // Extract knockout matches for bracket diagram
        $knockoutMatches = $matches->filter(fn ($m) => in_array($m->round, ['semi_final', 'third_place', 'final']));
        $bracketData = null;
        if ($format === 'two_group' && $knockoutMatches->count() > 0) {
            $bracketData = [
                'semi_x' => $knockoutMatches->first(fn ($m) => $m->round === 'semi_final' && $m->group_name === 'X'),
                'semi_y' => $knockoutMatches->first(fn ($m) => $m->round === 'semi_final' && $m->group_name === 'Y'),
                'final' => $knockoutMatches->first(fn ($m) => $m->round === 'final'),
                'third_place' => $knockoutMatches->first(fn ($m) => $m->round === 'third_place'),
            ];
        }

        $pdf = Pdf::loadView('pdf.results', compact(
            'sport', 'edition', 'matches', 'standingGroups', 'leagueCompleted',
            'title', 'categoryLabel', 'formatLabel', 'teamCount',
            'sportLogoBase64', 'editionLogoBase64', 'bracketData'
        ));

        $pdf->setPaper('A4', 'portrait');

        $filename = str()->slug("{$sport->name}-{$sport->category}-results") . '.pdf';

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
     * Results & standings page — sport-centric like index.
     *
     * - No sport selected → redirects focus to sport selection.
     * - Sport selected    → standings + matches with result recording.
     */
    public function results(Request $request): Response
    {
        $edition = Edition::where('status', 'active')->first();
        $sportSlug = $request->input('sport');
        $search = $request->input('search');

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();

        // Resolve sport by slug or fallback to ID for backward compat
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

            $matchesQuery = GameMatch::query()
                ->with(['sport', 'facultyA', 'facultyB', 'result.recordedBy', 'edition'])
                ->forEdition($edition->id)
                ->forSport($sportId);

            if ($search) $matchesQuery->search($search);

            $matches = $matchesQuery
                ->orderByRaw("FIELD(status, 'live', 'completed', 'scheduled', 'postponed', 'cancelled')")
                ->orderBy('match_date')
                ->orderBy('match_time')
                ->get()
                ->map(fn (GameMatch $m) => $this->formatMatch($m, true));

            $standingsData = $this->calculateStandings($edition->id, (int) $sportId);
            $standings = $standingsData['groups'];
            $leagueCompleted = $standingsData['league_completed'];
        }

        // ── Load athletes roster per faculty for scorer input ────
        $athletesByFaculty = [];
        if ($edition && $sportId) {
            $participations = Participation::with(['athletes' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
                ->where('edition_id', $edition->id)
                ->where('sport_id', $sportId)
                ->where('status', 'approved')
                ->get();

            foreach ($participations as $p) {
                $athletesByFaculty[$p->faculty_id] = $p->athletes->map(fn (Athlete $a) => [
                    'id' => $a->id,
                    'name' => $a->name,
                    'matric_no' => $a->matric_no,
                ])->values()->all();
            }
        }

        return Inertia::render('Matches/Results', [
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
            'sports' => $sports->map(fn (Sport $s) => [
                'id' => $s->id,
                'slug' => $s->slug,
                'name' => $s->name,
                'icon' => $s->icon,
                'category' => $s->category,
                'category_label' => $s->category_label,
            ]),
            'standings' => $standings,
            'leagueCompleted' => $leagueCompleted,
            'athletesByFaculty' => (object) $athletesByFaculty,
            'filters' => [
                'sport' => $resolvedSport?->slug ?? $sportSlug,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Save the league draw (group assignments + positions) for a sport.
     */
    public function saveDraw(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'sport_id' => 'required|exists:sports,id',
            'draw' => 'required|array',
            'draw.*.faculty_id' => 'required|exists:faculties,id',
            'draw.*.group_name' => 'nullable|string|max:10',
            'draw.*.draw_position' => 'required|integer|min:1',
        ]);

        $edition = Edition::where('status', 'active')->firstOrFail();
        $sportId = $validated['sport_id'];

        // Verify all faculties are approved participants
        $approvedIds = Participation::where('edition_id', $edition->id)
            ->where('sport_id', $sportId)
            ->where('status', 'approved')
            ->pluck('faculty_id')
            ->toArray();

        foreach ($validated['draw'] as $entry) {
            if (!in_array($entry['faculty_id'], $approvedIds)) {
                return back()->with('error', 'Invalid faculty in draw.');
            }
        }

        // For two-group format (6+), ensure both groups have faculties
        $teamCount = count($approvedIds);
        $drawEntries = collect($validated['draw']);

        if ($teamCount >= 6) {
            $groupA = $drawEntries->where('group_name', 'A');
            $groupB = $drawEntries->where('group_name', 'B');
            if ($groupA->isEmpty() || $groupB->isEmpty()) {
                return back()->with('error', 'Both Group A and Group B must have at least one team.');
            }
        }

        // Save draw to participations
        foreach ($validated['draw'] as $entry) {
            Participation::where('edition_id', $edition->id)
                ->where('sport_id', $sportId)
                ->where('faculty_id', $entry['faculty_id'])
                ->where('status', 'approved')
                ->update([
                    'group_name' => $entry['group_name'] ?? null,
                    'draw_position' => $entry['draw_position'],
                ]);
        }

        // Clear draw for any faculties not in the submitted draw
        $submittedIds = $drawEntries->pluck('faculty_id')->toArray();
        Participation::where('edition_id', $edition->id)
            ->where('sport_id', $sportId)
            ->where('status', 'approved')
            ->whereNotIn('faculty_id', $submittedIds)
            ->update([
                'group_name' => null,
                'draw_position' => null,
            ]);

        return back()->with('success', 'League draw saved successfully.');
    }

    /**
     * Auto-generate match schedule for a sport in the active edition.
     * Follows SAF rules:
     *  - ≤5 teams: Single group round-robin
     *  - ≥6 teams: Two groups (A & B) round-robin + semi-finals + final
     */
    public function autoGenerate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'sport_id' => 'required|exists:sports,id',
            'match_date' => 'nullable|date',
            'venue' => 'nullable|string|max:255',
        ]);

        $edition = Edition::where('status', 'active')->firstOrFail();
        $sport = Sport::findOrFail($validated['sport_id']);

        // Get approved faculties for this sport, respecting draw order
        $participations = Participation::where('edition_id', $edition->id)
            ->where('sport_id', $sport->id)
            ->where('status', 'approved')
            ->orderBy('draw_position')
            ->get();

        $teamCount = $participations->count();

        if ($teamCount < 2) {
            return back()->with('error', 'At least 2 approved teams are required to generate a schedule.');
        }

        // Check if draw has been set up
        $hasDrawSetup = $participations->whereNotNull('draw_position')->count() === $teamCount;

        if (!$hasDrawSetup) {
            return back()->with('error', 'Please set up the league draw before generating the schedule.');
        }

        // Clear existing matches for this sport + edition
        GameMatch::where('edition_id', $edition->id)
            ->where('sport_id', $sport->id)
            ->delete();

        $defaultDate = $validated['match_date'] ?? null;
        $defaultVenue = $validated['venue'] ?? $sport->venue;

        if ($teamCount <= 5) {
            // ─── Single Group Round-Robin ─────────────────────
            $orderedIds = $participations->pluck('faculty_id')->toArray();

            $this->generateRoundRobin(
                $edition->id,
                $sport->id,
                $orderedIds,
                'single_group',
                null,
                $defaultDate,
                $defaultVenue
            );
        } else {
            // ─── Two Groups + Knockout ───────────────────────
            // Use saved group assignments from draw
            $groupA = $participations->where('group_name', 'A')
                ->sortBy('draw_position')
                ->pluck('faculty_id')
                ->toArray();

            $groupB = $participations->where('group_name', 'B')
                ->sortBy('draw_position')
                ->pluck('faculty_id')
                ->toArray();

            if (empty($groupA) || empty($groupB)) {
                return back()->with('error', 'League draw must have faculties in both Group A and Group B.');
            }

            // Generate group stage matches
            $this->generateRoundRobin(
                $edition->id,
                $sport->id,
                $groupA,
                'two_group',
                'A',
                $defaultDate,
                $defaultVenue
            );

            $this->generateRoundRobin(
                $edition->id,
                $sport->id,
                $groupB,
                'two_group',
                'B',
                $defaultDate,
                $defaultVenue
            );

            // Generate semi-final placeholders
            $lastMatch = GameMatch::where('edition_id', $edition->id)
                ->where('sport_id', $sport->id)
                ->max('match_number') ?? 0;

            // Semi-final X: Winner A vs Runner-up B
            GameMatch::create([
                'edition_id' => $edition->id,
                'sport_id' => $sport->id,
                'format' => 'two_group',
                'round' => 'semi_final',
                'group_name' => 'X',
                'match_number' => $lastMatch + 1,
                'faculty_a_id' => null, // TBD — Winner Group A
                'faculty_b_id' => null, // TBD — Runner-up Group B
                'match_date' => $defaultDate,
                'venue' => $defaultVenue,
                'notes' => 'Winner Group A vs Runner-up Group B',
            ]);

            // Semi-final Y: Winner B vs Runner-up A
            GameMatch::create([
                'edition_id' => $edition->id,
                'sport_id' => $sport->id,
                'format' => 'two_group',
                'round' => 'semi_final',
                'group_name' => 'Y',
                'match_number' => $lastMatch + 2,
                'faculty_a_id' => null, // TBD — Winner Group B
                'faculty_b_id' => null, // TBD — Runner-up Group A
                'match_date' => $defaultDate,
                'venue' => $defaultVenue,
                'notes' => 'Winner Group B vs Runner-up Group A',
            ]);

            // 3rd Place placeholder
            GameMatch::create([
                'edition_id' => $edition->id,
                'sport_id' => $sport->id,
                'format' => 'two_group',
                'round' => 'third_place',
                'match_number' => $lastMatch + 3,
                'faculty_a_id' => null,
                'faculty_b_id' => null,
                'match_date' => $defaultDate,
                'venue' => $defaultVenue,
                'notes' => 'Loser Semi X vs Loser Semi Y',
            ]);

            // Final placeholder
            GameMatch::create([
                'edition_id' => $edition->id,
                'sport_id' => $sport->id,
                'format' => 'two_group',
                'round' => 'final',
                'match_number' => $lastMatch + 4,
                'faculty_a_id' => null,
                'faculty_b_id' => null,
                'match_date' => $defaultDate,
                'venue' => $defaultVenue,
                'notes' => 'Winner Semi X vs Winner Semi Y',
            ]);
        }

        $totalGenerated = GameMatch::where('edition_id', $edition->id)
            ->where('sport_id', $sport->id)
            ->count();

        return back()->with('success', "Schedule generated: {$totalGenerated} matches for {$sport->name}.");
    }

    // ─── Private Helpers ─────────────────────────────────

    /**
     * Generate round-robin matches for a group of teams.
     */
    private function generateRoundRobin(
        int $editionId,
        int $sportId,
        array $facultyIds,
        string $format,
        ?string $groupName,
        ?string $defaultDate,
        ?string $defaultVenue
    ): void {
        $teams = $facultyIds;
        $n = count($teams);

        // If odd number of teams, add a 'bye' (null)
        if ($n % 2 !== 0) {
            $teams[] = null;
            $n++;
        }

        $matchNumber = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->max('match_number') ?? 0;

        // Round-robin scheduling algorithm
        $rounds = $n - 1;
        $matchesPerRound = $n / 2;

        for ($round = 0; $round < $rounds; $round++) {
            for ($match = 0; $match < $matchesPerRound; $match++) {
                $home = ($match === 0) ? 0 : (($round + $match) % ($n - 1));
                // Fix: proper indexing
                $away = ($n - 1 - $match + $round) % ($n - 1);
                if ($match === 0) {
                    $away = $n - 1;
                } else {
                    $home = (($round + $match) % ($n - 1));
                    $away = (($round + $n - 1 - $match) % ($n - 1));
                }

                $teamA = $teams[$home] ?? null;
                $teamB = $teams[$away] ?? null;

                // Skip bye matches
                if ($teamA === null || $teamB === null) continue;

                $matchNumber++;

                GameMatch::create([
                    'edition_id' => $editionId,
                    'sport_id' => $sportId,
                    'format' => $format,
                    'round' => 'group',
                    'group_name' => $groupName,
                    'match_number' => $matchNumber,
                    'faculty_a_id' => $teamA,
                    'faculty_b_id' => $teamB,
                    'match_date' => $defaultDate,
                    'venue' => $defaultVenue,
                ]);
            }
        }
    }

    /**
     * Auto-advance teams to knockout rounds when group/semi matches complete.
     */
    private function autoAdvanceKnockout(GameMatch $match): void
    {
        // Only applies to two_group format
        if ($match->format !== 'two_group') return;

        if ($match->round === 'group') {
            $this->tryAdvanceGroupToSemis($match);
        } elseif ($match->round === 'semi_final') {
            $this->tryAdvanceSemisToFinals($match);
        }
    }

    /**
     * When all group matches complete, fill in semi-final teams.
     * Semi X: Winner A vs Runner-up B
     * Semi Y: Winner B vs Runner-up A
     */
    private function tryAdvanceGroupToSemis(GameMatch $match): void
    {
        $totalGroupMatches = GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'group')
            ->count();

        $completedGroupMatches = GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'group')
            ->where('status', 'completed')
            ->count();

        if ($totalGroupMatches === 0 || $totalGroupMatches !== $completedGroupMatches) return;

        // All group matches done — calculate standings
        $standingsData = $this->calculateStandings($match->edition_id, $match->sport_id);
        $groups = $standingsData['groups'];

        $winnerA = $groups['A'][0]['faculty_id'] ?? null;
        $runnerA = $groups['A'][1]['faculty_id'] ?? null;
        $winnerB = $groups['B'][0]['faculty_id'] ?? null;
        $runnerB = $groups['B'][1]['faculty_id'] ?? null;

        if (!$winnerA || !$runnerA || !$winnerB || !$runnerB) return;

        // Semi X: Winner A vs Runner-up B
        GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'semi_final')
            ->where('group_name', 'X')
            ->update([
                'faculty_a_id' => $winnerA,
                'faculty_b_id' => $runnerB,
            ]);

        // Semi Y: Winner B vs Runner-up A
        GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'semi_final')
            ->where('group_name', 'Y')
            ->update([
                'faculty_a_id' => $winnerB,
                'faculty_b_id' => $runnerA,
            ]);

        // Notify advancing teams
        $sport = Sport::find($match->sport_id);
        $advancingIds = array_filter([$winnerA, $runnerA, $winnerB, $runnerB]);
        $this->notifyFacultyManagers($advancingIds,
            "Mara ke Separuh Akhir — {$sport->name}",
            "Pasukan anda telah layak ke pusingan Separuh Akhir untuk {$sport->name}. Semak jadual perlawanan.",
            'success',
            route('results.index', ['sport' => $sport->slug])
        );
    }

    /**
     * When both semi-finals complete, fill in 3rd place & final teams.
     */
    private function tryAdvanceSemisToFinals(GameMatch $match): void
    {
        $semis = GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'semi_final')
            ->with('result')
            ->get();

        // Both semis must be completed
        if ($semis->count() < 2) return;
        if ($semis->where('status', 'completed')->count() < 2) return;

        $semiX = $semis->firstWhere('group_name', 'X');
        $semiY = $semis->firstWhere('group_name', 'Y');

        if (!$semiX?->result || !$semiY?->result) return;

        $winnerX = $semiX->result->winner_faculty_id;
        $loserX = $winnerX === $semiX->faculty_a_id ? $semiX->faculty_b_id : $semiX->faculty_a_id;

        $winnerY = $semiY->result->winner_faculty_id;
        $loserY = $winnerY === $semiY->faculty_a_id ? $semiY->faculty_b_id : $semiY->faculty_a_id;

        if (!$winnerX || !$winnerY) return; // Draws in semis — shouldn't happen but guard

        // Final: Winner X vs Winner Y
        GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'final')
            ->update([
                'faculty_a_id' => $winnerX,
                'faculty_b_id' => $winnerY,
            ]);

        // 3rd Place: Loser X vs Loser Y
        GameMatch::where('edition_id', $match->edition_id)
            ->where('sport_id', $match->sport_id)
            ->where('round', 'third_place')
            ->update([
                'faculty_a_id' => $loserX,
                'faculty_b_id' => $loserY,
            ]);

        // Notify teams about final & 3rd place
        $sport = Sport::find($match->sport_id);
        $this->notifyFacultyManagers(array_filter([$winnerX, $winnerY]),
            "Mara ke Final — {$sport->name}",
            "Tahniah! Pasukan anda layak ke FINAL {$sport->name}.",
            'success',
            route('results.index', ['sport' => $sport->slug])
        );
        $this->notifyFacultyManagers(array_filter([$loserX, $loserY]),
            "Perlawanan Tempat Ketiga — {$sport->name}",
            "Pasukan anda akan bertanding untuk tempat ketiga {$sport->name}.",
            'info',
            route('results.index', ['sport' => $sport->slug])
        );
    }

    /**
     * Public accessor for calculateStandings (used by MedalTallyController).
     */
    public function calculateStandingsPublic(int $editionId, int $sportId): array
    {
        return $this->calculateStandings($editionId, $sportId);
    }

    /**
     * Notify match result to both faculty managers.
     */
    private function notifyMatchResult(GameMatch $match): void
    {
        $match->loadMissing(['sport', 'facultyA', 'facultyB', 'result']);
        if (!$match->result || !$match->sport) return;

        $sport = $match->sport;
        $scoreA = $match->result->faculty_a_score;
        $scoreB = $match->result->faculty_b_score;
        $nameA = $match->facultyA?->short_name ?? 'TBD';
        $nameB = $match->facultyB?->short_name ?? 'TBD';
        $roundLabel = ucfirst(str_replace('_', ' ', $match->round));

        $title = "Keputusan Perlawanan — {$sport->name}";
        $body = "{$nameA} {$scoreA} - {$scoreB} {$nameB} ({$roundLabel})";
        $url = route('results.index', ['sport' => $sport->slug]);

        $facultyIds = array_filter([$match->faculty_a_id, $match->faculty_b_id]);
        $this->notifyFacultyManagers($facultyIds, $title, $body, 'info', $url);
    }

    /**
     * Notify all managers/deans of given faculties.
     */
    private function notifyFacultyManagers(array $facultyIds, string $title, string $body, string $type = 'info', ?string $url = null): void
    {
        if (empty($facultyIds)) return;

        $users = User::where('status', 'active')
            ->whereIn('faculty_id', $facultyIds)
            ->whereHas('roles', fn ($q) => $q->whereIn('name', ['faculty-manager', 'faculty-dean']))
            ->get();

        foreach ($users as $user) {
            $user->notify(new GeneralNotification($title, $body, $type, $url));
        }
    }

    /**
     * Calculate group standings from completed match results.
     * Includes ALL drawn teams (even those with 0 matches completed).
     */
    private function calculateStandings(int $editionId, int $sportId): array
    {
        // Start with all approved participations that have a draw set up
        $participations = Participation::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('status', 'approved')
            ->whereNotNull('draw_position')
            ->with('faculty')
            ->orderBy('draw_position')
            ->get();

        $standings = [];

        // Seed all drawn teams with zero stats
        foreach ($participations as $p) {
            $group = $p->group_name ?? '-';
            $key = "{$group}_{$p->faculty_id}";
            $standings[$key] = [
                'faculty_id' => $p->faculty_id,
                'faculty_name' => $p->faculty->name ?? 'Unknown',
                'faculty_short_name' => $p->faculty->short_name ?? '???',
                'faculty_color' => $p->faculty->color ?? '#666',
                'faculty_logo_url' => $p->faculty->logo_url ?? null,
                'group' => $group,
                'draw_position' => $p->draw_position,
                'played' => 0,
                'won' => 0,
                'drawn' => 0,
                'lost' => 0,
                'goals_for' => 0,
                'goals_against' => 0,
                'goal_difference' => 0,
                'points' => 0,
            ];
        }

        // Apply results from completed matches
        $matches = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('round', 'group')
            ->where('status', 'completed')
            ->with(['facultyA', 'facultyB', 'result'])
            ->get();

        foreach ($matches as $match) {
            if (!$match->result) continue;

            foreach (['faculty_a_id', 'faculty_b_id'] as $side) {
                $facultyId = $match->{$side};
                if (!$facultyId) continue;

                $group = $match->group_name ?? '-';
                $key = "{$group}_{$facultyId}";

                // If team wasn't seeded (should not happen), add them
                if (!isset($standings[$key])) {
                    $faculty = $side === 'faculty_a_id' ? $match->facultyA : $match->facultyB;
                    $standings[$key] = [
                        'faculty_id' => $facultyId,
                        'faculty_name' => $faculty->name ?? 'Unknown',
                        'faculty_short_name' => $faculty->short_name ?? '???',
                        'faculty_color' => $faculty->color ?? '#666',
                        'faculty_logo_url' => $faculty->logo_url ?? null,
                        'group' => $group,
                        'draw_position' => 99,
                        'played' => 0,
                        'won' => 0,
                        'drawn' => 0,
                        'lost' => 0,
                        'goals_for' => 0,
                        'goals_against' => 0,
                        'goal_difference' => 0,
                        'points' => 0,
                    ];
                }

                $result = $match->result;
                $isA = ($side === 'faculty_a_id');
                $scored = $isA ? $result->faculty_a_score : $result->faculty_b_score;
                $conceded = $isA ? $result->faculty_b_score : $result->faculty_a_score;
                $outcome = $result->outcomeFor($facultyId);

                $standings[$key]['played']++;
                $standings[$key]['goals_for'] += $scored;
                $standings[$key]['goals_against'] += $conceded;
                $standings[$key]['goal_difference'] = $standings[$key]['goals_for'] - $standings[$key]['goals_against'];

                if ($outcome === 'win') {
                    $standings[$key]['won']++;
                    $standings[$key]['points'] += 3;
                } elseif ($outcome === 'draw') {
                    $standings[$key]['drawn']++;
                    $standings[$key]['points'] += 1;
                } else {
                    $standings[$key]['lost']++;
                }
            }
        }

        // Sort: by group → points desc → goal difference desc → goals for desc → draw_position asc
        $standingsArray = array_values($standings);
        usort($standingsArray, function ($a, $b) {
            if ($a['group'] !== $b['group']) return strcmp($a['group'], $b['group']);
            if ($a['points'] !== $b['points']) return $b['points'] - $a['points'];
            if ($a['goal_difference'] !== $b['goal_difference']) return $b['goal_difference'] - $a['goal_difference'];
            if ($a['goals_for'] !== $b['goals_for']) return $b['goals_for'] - $a['goals_for'];
            return ($a['draw_position'] ?? 99) - ($b['draw_position'] ?? 99);
        });

        // Group by group_name
        $grouped = [];
        foreach ($standingsArray as $row) {
            $grouped[$row['group']][] = $row;
        }

        // ── Medal positions for single-group format ─────────────
        // When ALL group matches are completed in a single_group format,
        // standings directly determine Gold / Silver / Bronze.
        $format = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->value('format');

        $totalGroupMatches = GameMatch::where('edition_id', $editionId)
            ->where('sport_id', $sportId)
            ->where('round', 'group')
            ->count();

        $allGroupCompleted = $totalGroupMatches > 0
            && $totalGroupMatches === $matches->count();

        if ($format === 'single_group' && $allGroupCompleted) {
            foreach ($grouped as $group => &$rows) {
                foreach ($rows as $idx => &$row) {
                    $row['medal'] = match ($idx) {
                        0 => 'gold',
                        1 => 'silver',
                        2 => 'bronze',
                        default => null,
                    };
                }
            }
            unset($rows, $row);
        }

        return [
            'groups' => $grouped,
            'league_completed' => $format === 'single_group' && $allGroupCompleted,
            'format' => $format ?? 'single_group',
        ];
    }

    /**
     * Format a match for frontend consumption.
     */
    private function formatMatch(GameMatch $match, bool $withRecorder = false): array
    {
        $data = [
            'id' => $match->id,
            'edition_id' => $match->edition_id,
            'sport' => $match->sport ? [
                'id' => $match->sport->id,
                'name' => $match->sport->name,
                'icon' => $match->sport->icon,
                'category' => $match->sport->category,
                'category_label' => $match->sport->category_label,
            ] : null,
            'format' => $match->format,
            'format_label' => $match->format_label,
            'round' => $match->round,
            'round_label' => $match->round_label,
            'group_name' => $match->group_name,
            'match_number' => $match->match_number,
            'faculty_a' => $match->facultyA ? [
                'id' => $match->facultyA->id,
                'name' => $match->facultyA->name,
                'short_name' => $match->facultyA->short_name,
                'color' => $match->facultyA->color,
                'logo_url' => $match->facultyA->logo_url,
            ] : null,
            'faculty_b' => $match->facultyB ? [
                'id' => $match->facultyB->id,
                'name' => $match->facultyB->name,
                'short_name' => $match->facultyB->short_name,
                'color' => $match->facultyB->color,
                'logo_url' => $match->facultyB->logo_url,
            ] : null,
            'title' => $match->title,
            'match_date' => $match->match_date?->format('d M Y'),
            'match_date_raw' => $match->match_date?->toDateString(),
            'match_time' => $match->match_time ? \Carbon\Carbon::parse($match->match_time)->format('H:i') : null,
            'venue' => $match->venue,
            'court' => $match->court,
            'status' => $match->status,
            'status_label' => $match->status_label,
            'status_color' => $match->status_color,
            'referee' => $match->referee,
            'notes' => $match->notes,
            'result' => $match->result ? [
                'id' => $match->result->id,
                'faculty_a_score' => $match->result->faculty_a_score,
                'faculty_b_score' => $match->result->faculty_b_score,
                'winner_faculty_id' => $match->result->winner_faculty_id,
                'is_draw' => $match->result->is_draw,
                'score_display' => $match->result->score_display,
                'extra_data' => $match->result->extra_data,
            ] : null,
            'created_at' => $match->created_at?->toISOString(),
        ];

        if ($withRecorder && $match->result?->recordedBy) {
            $data['result']['recorded_by'] = [
                'id' => $match->result->recordedBy->id,
                'name' => $match->result->recordedBy->name,
            ];
        }

        return $data;
    }
}
