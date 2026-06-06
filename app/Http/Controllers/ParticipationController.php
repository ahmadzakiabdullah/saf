<?php

namespace App\Http\Controllers;

use App\Models\Edition;
use App\Models\Faculty;
use App\Models\Participation;
use App\Models\Sport;
use App\Traits\ResolvesFaculty;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParticipationController extends Controller
{
    use ResolvesFaculty;
    /**
     * Sport selection dashboard for Faculty Manager.
     * Shows all available sports and current selection status.
     */
    public function index(Request $request): Response
    {
        [$faculty, $faculties, $isAdmin] = $this->resolveFaculty($request);

        $edition = Edition::where('status', 'active')->first();

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();

        // Get existing participations for this faculty + edition
        $participations = $edition
            ? Participation::where('faculty_id', $faculty->id)
                ->where('edition_id', $edition->id)
                ->with('sport')
                ->get()
                ->keyBy('sport_id')
            : collect();

        $sportsData = $sports->map(fn (Sport $sport) => [
            'id' => $sport->id,
            'name' => $sport->name,
            'icon' => $sport->icon,
            'category' => $sport->category,
            'category_label' => $sport->category_label,
            'max_players' => $sport->max_players,
            'quota_male' => $sport->quota_male,
            'quota_female' => $sport->quota_female,
            'managers' => $sport->managers,
            'quota_summary' => $sport->quota_summary,
            'venue' => $sport->venue,
            'phase' => $sport->phase,
            'participation' => $participations->has($sport->id) ? [
                'id' => $participations[$sport->id]->id,
                'slug' => $participations[$sport->id]->slug,
                'status' => $participations[$sport->id]->status,
                'status_label' => $participations[$sport->id]->status_label,
                'remarks' => $participations[$sport->id]->remarks,
            ] : null,
        ]);

        return Inertia::render('Participations/Index', [
            'faculty' => [
                'id' => $faculty->id,
                'name' => $faculty->name,
                'short_name' => $faculty->short_name,
            ],
            'faculties' => $faculties->map(fn (Faculty $f) => [
                'id' => $f->id,
                'short_name' => $f->short_name,
            ]),
            'isAdmin' => $isAdmin,
            'edition' => $edition ? [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
                'is_registration_open' => $edition->is_registration_open,
                'registration_start' => $edition->registration_start?->toDateString(),
                'registration_end' => $edition->registration_end?->toDateString(),
            ] : null,
            'sports' => $sportsData,
            'summary' => [
                'total_sports' => $sports->count(),
                'selected' => $participations->count(),
                'draft' => $participations->where('status', 'draft')->count(),
                'submitted' => $participations->where('status', 'submitted')->count(),
                'approved' => $participations->where('status', 'approved')->count(),
                'rejected' => $participations->where('status', 'rejected')->count(),
            ],
        ]);
    }

    /**
     * Toggle sport interest (add/remove from draft).
     */
    public function toggle(Request $request, Sport $sport): RedirectResponse
    {
        $user = $request->user();
        $faculty = $user->faculty;
        $edition = Edition::where('status', 'active')->firstOrFail();

        $participation = Participation::where('faculty_id', $faculty->id)
            ->where('edition_id', $edition->id)
            ->where('sport_id', $sport->id)
            ->first();

        if ($participation) {
            // Can only remove if still in draft
            if ($participation->status !== 'draft') {
                return back()->with('error', 'Cannot remove a sport that has already been submitted.');
            }
            $participation->delete();
            return back()->with('success', "{$sport->name} removed from selection.");
        }

        Participation::create([
            'faculty_id' => $faculty->id,
            'edition_id' => $edition->id,
            'sport_id' => $sport->id,
            'status' => 'draft',
        ]);

        return back()->with('success', "{$sport->name} added to selection.");
    }

    /**
     * Submit all draft selections to Dean for approval.
     */
    public function submit(Request $request): RedirectResponse
    {
        $user = $request->user();
        $faculty = $user->faculty;
        $edition = Edition::where('status', 'active')->firstOrFail();

        $drafts = Participation::where('faculty_id', $faculty->id)
            ->where('edition_id', $edition->id)
            ->where('status', 'draft')
            ->get();

        if ($drafts->isEmpty()) {
            return back()->with('error', 'No draft selections to submit.');
        }

        foreach ($drafts as $participation) {
            $participation->update([
                'status' => 'submitted',
                'submitted_by' => $user->id,
                'submitted_at' => now(),
            ]);
        }

        return back()->with('success', "{$drafts->count()} sport(s) submitted for Dean approval.");
    }

    /**
     * Export sport participation confirmation as PDF.
     */
    public function exportConfirmation(Request $request)
    {
        [$faculty, $faculties, $isAdmin] = $this->resolveFaculty($request);

        $edition = Edition::where('status', 'active')->firstOrFail();

        $sports = Sport::active()->orderBy('phase')->orderBy('name')->get();

        $participations = Participation::where('faculty_id', $faculty->id)
            ->where('edition_id', $edition->id)
            ->where('status', 'approved')
            ->get();

        $participationMap = $participations->keyBy('sport_id');

        $categoryLabels = [
            'male' => 'Male',
            'female' => 'Female',
            'mixed' => 'Mixed',
        ];

        $title = "Sports Participation Confirmation - {$faculty->short_name}";
        $totalSports = $sports->count();

        $facultyLogoBase64 = $this->getLogoBase64($faculty->logo);
        $editionLogoBase64 = $this->getLogoBase64($edition->logo);

        $pdf = Pdf::loadView('pdf.confirmation', compact(
            'sports', 'participationMap', 'faculty', 'edition',
            'title', 'totalSports', 'categoryLabels',
            'facultyLogoBase64', 'editionLogoBase64'
        ));

        $pdf->setPaper('A4', 'portrait');

        $filename = str()->slug("{$faculty->short_name}-sports-participation-confirmation") . '.pdf';

        if ($request->query('preview')) {
            return $pdf->stream($filename);
        }

        return $pdf->download($filename);
    }

    /**
     * Registration dashboard — list of approved sports with progress.
     */
    public function registrationIndex(Request $request): Response
    {
        [$faculty, $faculties, $isAdmin] = $this->resolveFaculty($request);

        $edition = Edition::where('status', 'active')->first();

        $registrations = collect();

        if ($edition) {
            $participations = Participation::where('faculty_id', $faculty->id)
                ->where('edition_id', $edition->id)
                ->where('status', 'approved')
                ->with(['sport', 'athletes', 'officials'])
                ->get();

            $registrations = $participations->map(function (Participation $p) {
                $sport = $p->sport;
                $maleCount = $p->athletes->where('gender', 'male')->where('status', '!=', 'withdrawn')->count();
                $femaleCount = $p->athletes->where('gender', 'female')->where('status', '!=', 'withdrawn')->count();
                $officialCount = $p->officials->count();

                $maleOk = $sport->quota_male === 0 || $maleCount >= $sport->quota_male;
                $femaleOk = $sport->quota_female === 0 || $femaleCount >= $sport->quota_female;
                $officialOk = $officialCount >= $sport->managers;

                return [
                    'id' => $p->id,
                    'slug' => $p->slug,
                    'sport' => [
                        'name' => $sport->name,
                        'icon' => $sport->icon,
                        'category' => $sport->category,
                        'category_label' => $sport->category_label,
                        'quota_male' => $sport->quota_male,
                        'quota_female' => $sport->quota_female,
                        'managers' => $sport->managers,
                    ],
                    'quota' => [
                        'male' => $maleCount,
                        'female' => $femaleCount,
                        'officials' => $officialCount,
                        'total_athletes' => $maleCount + $femaleCount,
                    ],
                    'is_complete' => $maleOk && $femaleOk && $officialOk,
                ];
            })->sortBy('sport.name')->values();
        }

        return Inertia::render('Registrations/Index', [
            'faculty' => [
                'id' => $faculty->id,
                'name' => $faculty->name,
                'short_name' => $faculty->short_name,
            ],
            'faculties' => $faculties->map(fn (Faculty $f) => [
                'id' => $f->id,
                'short_name' => $f->short_name,
            ]),
            'isAdmin' => $isAdmin,
            'edition' => $edition ? [
                'id' => $edition->id,
                'name' => $edition->name,
            ] : null,
            'registrations' => $registrations,
        ]);
    }

    /**
     * Show registration page for an approved participation.
     * Manager registers athletes and officials here.
     */
    public function register(Request $request, Participation $participation): Response
    {
        $this->authorizeParticipation($request, $participation);

        if ($participation->status !== 'approved') {
            abort(403, 'This sport has not been approved yet.');
        }

        $participation->load(['sport', 'faculty', 'edition', 'athletes', 'officials']);
        $sport = $participation->sport;

        return Inertia::render('Participations/Register', [
            'participation' => [
                'id' => $participation->id,
                'slug' => $participation->slug,
                'status' => $participation->status,
                'sport' => [
                    'id' => $sport->id,
                    'name' => $sport->name,
                    'icon' => $sport->icon,
                    'category' => $sport->category,
                    'category_label' => $sport->category_label,
                    'max_players' => $sport->max_players,
                    'quota_male' => $sport->quota_male,
                    'quota_female' => $sport->quota_female,
                    'managers' => $sport->managers,
                    'quota_summary' => $sport->quota_summary,
                ],
                'faculty' => [
                    'id' => $participation->faculty->id,
                    'name' => $participation->faculty->name,
                    'short_name' => $participation->faculty->short_name,
                ],
                'edition' => [
                    'id' => $participation->edition->id,
                    'name' => $participation->edition->name,
                ],
                'athletes' => $participation->athletes->map(fn ($a) => [
                    'id' => $a->id,
                    'name' => $a->name,
                    'matric_no' => $a->matric_no,
                    'gender' => $a->gender,
                    'phone' => $a->phone,
                    'email' => $a->email,
                    'ic_number' => $a->ic_number,
                    'status' => $a->status,
                    'notes' => $a->notes,
                ]),
                'officials' => $participation->officials->map(fn ($o) => [
                    'id' => $o->id,
                    'name' => $o->name,
                    'position' => $o->position,
                    'phone' => $o->phone,
                    'email' => $o->email,
                    'ic_number' => $o->ic_number,
                    'notes' => $o->notes,
                ]),
                'quota' => [
                    'male_registered' => $participation->athletes->where('gender', 'male')->where('status', '!=', 'withdrawn')->count(),
                    'female_registered' => $participation->athletes->where('gender', 'female')->where('status', '!=', 'withdrawn')->count(),
                    'officials_registered' => $participation->officials->count(),
                ],
            ],
        ]);
    }

    /**
     * Store a new athlete under a participation.
     */
    public function storeAthlete(Request $request, Participation $participation): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeParticipation($request, $participation);
        if ($participation->status !== 'approved') {
            abort(403, 'Participation must be approved before adding athletes.');
        }

        $sport = $participation->sport;

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'matric_no' => ['nullable', 'string', 'max:50'],
            'gender' => ['required', 'in:male,female'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'ic_number' => ['nullable', 'string', 'max:20'],
            'status' => ['required', 'in:active,reserve'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        // Check quota
        $currentCount = $participation->athletes()
            ->where('gender', $request->gender)
            ->where('status', '!=', 'withdrawn')
            ->count();

        $quota = $request->gender === 'male' ? $sport->quota_male : $sport->quota_female;
        if ($quota > 0 && $currentCount >= $quota) {
            return back()->with('error', "Quota for {$request->gender} athletes has been reached ({$quota}).");
        }

        $participation->athletes()->create($request->only([
            'name', 'matric_no', 'gender', 'phone', 'email', 'ic_number', 'status', 'notes',
        ]));

        return back()->with('success', "Athlete {$request->name} registered successfully.");
    }

    /**
     * Update an athlete.
     */
    public function updateAthlete(Request $request, Participation $participation, $athleteId): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeParticipation($request, $participation);
        if ($participation->status !== 'approved') {
            abort(403, 'Participation must be approved before editing athletes.');
        }

        $athlete = $participation->athletes()->findOrFail($athleteId);

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'matric_no' => ['nullable', 'string', 'max:50'],
            'gender' => ['required', 'in:male,female'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'ic_number' => ['nullable', 'string', 'max:20'],
            'status' => ['required', 'in:active,reserve,withdrawn'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        // If gender changed, check quota for new gender
        if ($request->gender !== $athlete->gender) {
            $sport = $participation->sport;
            $newQuota = $request->gender === 'male' ? $sport->quota_male : $sport->quota_female;
            $currentCount = $participation->athletes()
                ->where('gender', $request->gender)
                ->where('status', '!=', 'withdrawn')
                ->where('id', '!=', $athlete->id)
                ->count();
            if ($newQuota > 0 && $currentCount >= $newQuota) {
                return back()->with('error', "Quota for {$request->gender} athletes has been reached ({$newQuota}).");
            }
        }

        $athlete->update($request->only([
            'name', 'matric_no', 'gender', 'phone', 'email', 'ic_number', 'status', 'notes',
        ]));

        return back()->with('success', "Athlete {$request->name} updated successfully.");
    }

    /**
     * Remove an athlete.
     */
    public function destroyAthlete(Request $request, Participation $participation, $athleteId): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeParticipation($request, $participation);

        $athlete = $participation->athletes()->findOrFail($athleteId);
        $name = $athlete->name;
        $athlete->delete();

        return back()->with('success', "Athlete {$name} removed.");
    }

    /**
     * Store a new official under a participation.
     */
    public function storeOfficial(Request $request, Participation $participation): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeParticipation($request, $participation);
        if ($participation->status !== 'approved') {
            abort(403, 'Participation must be approved before adding officials.');
        }

        $sport = $participation->sport;

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'ic_number' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        // Check official quota
        $currentCount = $participation->officials()->count();
        if ($currentCount >= $sport->managers) {
            return back()->with('error', "Official quota has been reached ({$sport->managers}).");
        }

        $participation->officials()->create($request->only([
            'name', 'position', 'phone', 'email', 'ic_number', 'notes',
        ]));

        return back()->with('success', "Official {$request->name} registered successfully.");
    }

    /**
     * Update an official.
     */
    public function updateOfficial(Request $request, Participation $participation, $officialId): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeParticipation($request, $participation);
        if ($participation->status !== 'approved') {
            abort(403, 'Participation must be approved before editing officials.');
        }

        $official = $participation->officials()->findOrFail($officialId);

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'ic_number' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $official->update($request->only([
            'name', 'position', 'phone', 'email', 'ic_number', 'notes',
        ]));

        return back()->with('success', "Official {$request->name} updated successfully.");
    }

    /**
     * Remove an official.
     */
    public function destroyOfficial(Request $request, Participation $participation, $officialId): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeParticipation($request, $participation);

        $official = $participation->officials()->findOrFail($officialId);
        $name = $official->name;
        $official->delete();

        return back()->with('success', "Official {$name} removed.");
    }

    /**
     * Export participation registration as PDF.
     */
    public function exportPdf(Request $request, Participation $participation)
    {
        $this->authorizeParticipation($request, $participation);

        $participation->load(['sport', 'faculty', 'edition', 'athletes', 'officials']);

        $sport = $participation->sport;
        $faculty = $participation->faculty;
        $edition = $participation->edition;
        $athletes = $participation->athletes->sortBy('name');
        $officials = $participation->officials->sortBy('name');

        $title = "Registration {$sport->name} ({$sport->category_label}) - {$faculty->short_name}";

        $categoryLabel = match ($sport->category) {
            'male' => 'MALE',
            'female' => 'FEMALE',
            'mixed' => 'MIXED',
            default => strtoupper($sport->category),
        };

        // Convert logos to base64 for DomPDF
        $facultyLogoBase64 = $this->getLogoBase64($faculty->logo);
        $editionLogoBase64 = $this->getLogoBase64($edition->logo);

        $pdf = Pdf::loadView('pdf.registration', compact(
            'participation', 'sport', 'faculty', 'edition', 'athletes', 'officials',
            'title', 'categoryLabel', 'facultyLogoBase64', 'editionLogoBase64'
        ));

        $pdf->setPaper('A4', 'portrait');

        $filename = str()->slug("{$faculty->short_name}-{$sport->name}-{$sport->category}") . '.pdf';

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
}
