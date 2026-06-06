<?php

namespace App\Http\Controllers;

use App\Models\Edition;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class EditionController extends Controller
{
    /**
     * List editions with filters and search.
     */
    public function index(Request $request): Response
    {
        $query = Edition::search($request->get('search'))
            ->orderByDesc('year');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $editions = $query->paginate(20)->withQueryString();

        $editions->through(fn (Edition $edition) => [
            'id' => $edition->id,
            'name' => $edition->name,
            'year' => $edition->year,
            'theme' => $edition->theme,
            'logo' => $edition->logo_url,
            'start_date' => $edition->start_date?->format('d M Y'),
            'end_date' => $edition->end_date?->format('d M Y'),
            'registration_start' => $edition->registration_start?->format('d M Y'),
            'registration_end' => $edition->registration_end?->format('d M Y'),
            'is_registration_open' => $edition->is_registration_open,
            'status' => $edition->status,
            'status_label' => $edition->status_label,
            'description' => $edition->description,
            'created_at' => $edition->created_at->toISOString(),
        ]);

        $stats = [
            'total' => Edition::count(),
            'active' => Edition::where('status', 'active')->count(),
            'upcoming' => Edition::where('status', 'upcoming')->count(),
            'completed' => Edition::where('status', 'completed')->count(),
        ];

        return Inertia::render('Editions/Index', [
            'editions' => $editions,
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
        return Inertia::render('Editions/Create');
    }

    /**
     * Store a new edition.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'year' => 'required|integer|min:2020|max:2099',
            'theme' => 'nullable|string|max:255',
            'logo' => 'nullable|image|max:2048',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'registration_start' => 'nullable|date',
            'registration_end' => 'nullable|date|after_or_equal:registration_start',
            'status' => 'required|in:upcoming,active,completed',
            'description' => 'nullable|string|max:2000',
        ]);

        // If setting this edition as active, deactivate others
        if ($validated['status'] === 'active') {
            Edition::where('status', 'active')->update(['status' => 'upcoming']);
        }

        if ($request->hasFile('logo')) {
            $validated['logo'] = $request->file('logo')->store('editions', 'public');
        }

        Edition::create($validated);

        return redirect()->route('editions.index')->with('success', 'Edition created successfully.');
    }

    /**
     * Show edit form.
     */
    public function edit(Edition $edition): Response
    {
        return Inertia::render('Editions/Edit', [
            'edition' => [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
                'theme' => $edition->theme,
                'logo' => $edition->logo_url,
                'start_date' => $edition->start_date?->format('Y-m-d'),
                'end_date' => $edition->end_date?->format('Y-m-d'),
                'registration_start' => $edition->registration_start?->format('Y-m-d'),
                'registration_end' => $edition->registration_end?->format('Y-m-d'),
                'status' => $edition->status,
                'description' => $edition->description,
            ],
        ]);
    }

    /**
     * Update existing edition.
     */
    public function update(Request $request, Edition $edition): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'year' => 'required|integer|min:2020|max:2099',
            'theme' => 'nullable|string|max:255',
            'logo' => 'nullable|image|max:2048',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'registration_start' => 'nullable|date',
            'registration_end' => 'nullable|date|after_or_equal:registration_start',
            'status' => 'required|in:upcoming,active,completed',
            'description' => 'nullable|string|max:2000',
        ]);

        // If setting this edition as active, deactivate others
        if ($validated['status'] === 'active' && $edition->status !== 'active') {
            Edition::where('status', 'active')->update(['status' => 'upcoming']);
        }

        if ($request->hasFile('logo')) {
            if ($edition->logo) {
                Storage::disk('public')->delete($edition->logo);
            }
            $validated['logo'] = $request->file('logo')->store('editions', 'public');
        }

        $edition->update($validated);

        return redirect()->route('editions.index')->with('success', 'Edition updated successfully.');
    }

    /**
     * Delete an edition.
     */
    public function destroy(Edition $edition): RedirectResponse
    {
        if ($edition->logo) {
            Storage::disk('public')->delete($edition->logo);
        }

        $edition->delete();

        return redirect()->route('editions.index')->with('success', 'Edition deleted successfully.');
    }

    /**
     * Set an edition as active.
     */
    public function setActive(Edition $edition): RedirectResponse
    {
        Edition::where('status', 'active')->update(['status' => 'upcoming']);
        $edition->update(['status' => 'active']);

        return redirect()->route('editions.index')->with('success', "'{$edition->name}' is now the active edition.");
    }
}
