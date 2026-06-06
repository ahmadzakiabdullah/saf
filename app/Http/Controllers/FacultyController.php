<?php

namespace App\Http\Controllers;

use App\Models\Faculty;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FacultyController extends Controller
{
    /**
     * List faculties with filters and search.
     */
    public function index(Request $request): Response
    {
        $query = Faculty::with('manager:id,name,email,avatar')
            ->search($request->get('search'))
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $faculties = $query->paginate(20)->withQueryString();

        $faculties->through(fn (Faculty $faculty) => [
            'id' => $faculty->id,
            'name' => $faculty->name,
            'code' => $faculty->code,
            'short_name' => $faculty->short_name,
            'logo' => $faculty->logo_url,
            'color' => $faculty->color,
            'manager' => $faculty->manager ? [
                'id' => $faculty->manager->id,
                'name' => $faculty->manager->name,
                'avatar' => $faculty->manager->avatar_url,
            ] : null,
            'phone' => $faculty->phone,
            'email' => $faculty->email,
            'status' => $faculty->status,
            'created_at' => $faculty->created_at->toISOString(),
        ]);

        $stats = [
            'total' => Faculty::count(),
            'active' => Faculty::active()->count(),
            'inactive' => Faculty::where('status', 'inactive')->count(),
            'with_manager' => Faculty::whereNotNull('manager_id')->count(),
        ];

        return Inertia::render('Faculties/Index', [
            'faculties' => $faculties,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Show create form.
     */
    public function create(): Response
    {
        $managers = User::where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Faculties/Create', [
            'managers' => $managers,
        ]);
    }

    /**
     * Store a new faculty.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:20|unique:faculties,code',
            'short_name' => 'nullable|string|max:20',
            'logo' => 'nullable|image|max:2048',
            'color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'manager_id' => 'nullable|exists:users,id',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'status' => 'required|in:active,inactive',
        ]);

        if ($request->hasFile('logo')) {
            $validated['logo'] = $request->file('logo')->store('faculties', 'public');
        }

        Faculty::create($validated);

        return redirect()->route('faculties.index')->with('success', 'Faculty created successfully.');
    }

    /**
     * Show edit form.
     */
    public function edit(Faculty $faculty): Response
    {
        $managers = User::where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Faculties/Edit', [
            'faculty' => [
                'id' => $faculty->id,
                'name' => $faculty->name,
                'code' => $faculty->code,
                'short_name' => $faculty->short_name,
                'logo' => $faculty->logo_url,
                'color' => $faculty->color,
                'manager_id' => $faculty->manager_id,
                'phone' => $faculty->phone,
                'email' => $faculty->email,
                'status' => $faculty->status,
            ],
            'managers' => $managers,
        ]);
    }

    /**
     * Update existing faculty.
     */
    public function update(Request $request, Faculty $faculty): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => ['required', 'string', 'max:20', Rule::unique('faculties')->ignore($faculty->id)],
            'short_name' => 'nullable|string|max:20',
            'logo' => 'nullable|image|max:2048',
            'color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'manager_id' => 'nullable|exists:users,id',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'status' => 'required|in:active,inactive',
        ]);

        if ($request->hasFile('logo')) {
            // Delete old logo
            if ($faculty->logo) {
                Storage::disk('public')->delete($faculty->logo);
            }
            $validated['logo'] = $request->file('logo')->store('faculties', 'public');
        }

        $faculty->update($validated);

        return redirect()->route('faculties.index')->with('success', 'Faculty updated successfully.');
    }

    /**
     * Delete a faculty.
     */
    public function destroy(Faculty $faculty): RedirectResponse
    {
        // Delete logo file if exists
        if ($faculty->logo) {
            Storage::disk('public')->delete($faculty->logo);
        }

        $faculty->delete();

        return redirect()->route('faculties.index')->with('success', 'Faculty deleted successfully.');
    }
}
