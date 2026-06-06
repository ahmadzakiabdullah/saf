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

class ApprovalController extends Controller
{
    use ResolvesFaculty;

    /**
     * Dean's approval dashboard.
     * Shows all submissions from their faculty pending review.
     */
    public function index(Request $request): Response
    {
        [$faculty, $faculties, $isAdmin] = $this->resolveFaculty($request);

        $edition = Edition::where('status', 'active')->first();

        $participations = $edition
            ? Participation::where('faculty_id', $faculty->id)
                ->where('edition_id', $edition->id)
                ->with(['sport', 'submittedBy'])
                ->orderByRaw("FIELD(status, 'submitted', 'approved', 'rejected', 'draft')")
                ->get()
                ->map(fn (Participation $p) => [
                    'id' => $p->id,
                    'slug' => $p->slug,
                    'sport' => [
                        'id' => $p->sport->id,
                        'name' => $p->sport->name,
                        'icon' => $p->sport->icon,
                        'category' => $p->sport->category,
                        'category_label' => $p->sport->category_label,
                        'max_players' => $p->sport->max_players,
                        'quota_summary' => $p->sport->quota_summary,
                        'phase' => $p->sport->phase,
                    ],
                    'status' => $p->status,
                    'status_label' => $p->status_label,
                    'remarks' => $p->remarks,
                    'submitted_by' => $p->submittedBy ? [
                        'id' => $p->submittedBy->id,
                        'name' => $p->submittedBy->name,
                    ] : null,
                    'submitted_at' => $p->submitted_at?->toISOString(),
                    'approved_at' => $p->approved_at?->toISOString(),
                    'rejected_at' => $p->rejected_at?->toISOString(),
                ])
            : collect();

        return Inertia::render('Approvals/Index', [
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
            ] : null,
            'participations' => $participations,
            'summary' => [
                'total' => $participations->count(),
                'submitted' => $participations->where('status', 'submitted')->count(),
                'approved' => $participations->where('status', 'approved')->count(),
                'rejected' => $participations->where('status', 'rejected')->count(),
            ],
        ]);
    }

    /**
     * Show registration details for a participation (Dean/Admin read-only view).
     */
    public function show(Request $request, Participation $participation): Response
    {
        $this->authorizeParticipation($request, $participation);

        $participation->load(['sport', 'faculty', 'edition', 'athletes', 'officials']);
        $sport = $participation->sport;

        return Inertia::render('Approvals/Show', [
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
            ],
        ]);
    }

    /**
     * Export registration PDF (Dean/Admin view).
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

    /**
     * Export confirmation PDF (Sports Participation Confirmation Form) for Dean/Admin.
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
     * Approve a participation.
     * Dean approves own faculty; Admin can approve on behalf of any faculty.
     */
    public function approve(Request $request, Participation $participation): RedirectResponse
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isFacultyDean()) {
            abort(403, 'Only the Dean or Admin can approve submissions.');
        }

        // Dean can only approve their own faculty
        if (!$user->isAdmin() && $participation->faculty_id !== $user->faculty_id) {
            abort(403);
        }

        if ($participation->status !== 'submitted') {
            return back()->with('error', 'This submission is not pending approval.');
        }

        $request->validate([
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $participation->update([
            'status' => 'approved',
            'approved_by' => $user->id,
            'approved_at' => now(),
            'remarks' => $request->remarks,
        ]);

        return back()->with('success', "{$participation->sport->name} has been approved.");
    }

    /**
     * Reject a participation.
     * Dean rejects own faculty; Admin can reject on behalf of any faculty.
     */
    public function reject(Request $request, Participation $participation): RedirectResponse
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isFacultyDean()) {
            abort(403, 'Only the Dean or Admin can reject submissions.');
        }

        // Dean can only reject their own faculty
        if (!$user->isAdmin() && $participation->faculty_id !== $user->faculty_id) {
            abort(403);
        }

        if ($participation->status !== 'submitted') {
            return back()->with('error', 'This submission is not pending approval.');
        }

        $request->validate([
            'remarks' => ['required', 'string', 'max:500'],
        ]);

        $participation->update([
            'status' => 'rejected',
            'approved_by' => $user->id,
            'rejected_at' => now(),
            'remarks' => $request->remarks,
        ]);

        return back()->with('success', "{$participation->sport->name} has been rejected.");
    }

    /**
     * Approve all pending submissions at once.
     * Dean approves own faculty; Admin can approve on behalf of any faculty.
     */
    public function approveAll(Request $request): RedirectResponse
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isFacultyDean()) {
            abort(403, 'Only the Dean or Admin can approve submissions.');
        }

        // Admin uses faculty_id from query; Dean uses own faculty
        if ($user->isAdmin()) {
            $facultyId = $request->query('faculty_id');
            $faculty = Faculty::findOrFail($facultyId);
        } else {
            $faculty = $user->faculty;
        }

        $edition = Edition::where('status', 'active')->firstOrFail();

        $count = Participation::where('faculty_id', $faculty->id)
            ->where('edition_id', $edition->id)
            ->where('status', 'submitted')
            ->update([
                'status' => 'approved',
                'approved_by' => $user->id,
                'approved_at' => now(),
            ]);

        return back()->with('success', "{$count} sport(s) approved.");
    }
}
