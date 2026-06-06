<?php

namespace App\Traits;

use App\Models\Faculty;
use Illuminate\Http\Request;

trait ResolvesFaculty
{
    /**
     * Resolve the faculty for the current request.
     * - Admin: uses ?faculty_id query param (can view any faculty)
     * - Faculty user: uses their assigned faculty
     *
     * Returns [Faculty, Collection of all faculties (for admin selector), bool isAdmin]
     */
    protected function resolveFaculty(Request $request): array
    {
        $user = $request->user();
        $isAdmin = $user->isAdmin();

        if ($isAdmin) {
            $faculties = Faculty::orderBy('short_name')->get();
            $facultyId = $request->query('faculty_id', $faculties->first()?->id);
            $faculty = Faculty::find($facultyId);

            if (!$faculty) {
                abort(404, 'Faculty not found.');
            }

            return [$faculty, $faculties, true];
        }

        $faculty = $user->faculty;

        if (!$faculty) {
            abort(403, 'You are not assigned to any faculty.');
        }

        return [$faculty, collect(), false];
    }

    /**
     * Check if admin or if participation belongs to user's faculty.
     */
    protected function authorizeParticipation(Request $request, $participation): void
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return; // Admin can view all
        }

        if ($participation->faculty_id !== $user->faculty_id) {
            abort(403);
        }
    }
}
