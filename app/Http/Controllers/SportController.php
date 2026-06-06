<?php

namespace App\Http\Controllers;

use App\Models\Sport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SportController extends Controller
{
    /**
     * List sports with filters and search.
     */
    public function index(Request $request): Response
    {
        $phase = $request->get('phase', '1');

        $query = Sport::search($request->get('search'))
            ->category($request->get('category'))
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($phase !== 'all') {
            $query->where('phase', $phase);
        }

        $sports = $query->paginate(20)->withQueryString();

        $sports->through(fn (Sport $sport) => [
            'id' => $sport->id,
            'name' => $sport->name,
            'icon' => $sport->icon,
            'category' => $sport->category,
            'category_label' => $sport->category_label,
            'max_players' => $sport->max_players,
            'quota_male' => $sport->quota_male,
            'quota_female' => $sport->quota_female,
            'quota_summary' => $sport->quota_summary,
            'managers' => $sport->managers,
            'description' => $sport->description,
            'venue' => $sport->venue,
            'status' => $sport->status,
            'phase' => $sport->phase,
            'created_at' => $sport->created_at->toISOString(),
        ]);

        $stats = [
            'total' => Sport::count(),
            'active' => Sport::active()->count(),
            'male' => Sport::where('category', 'male')->count(),
            'female' => Sport::where('category', 'female')->count(),
            'mixed' => Sport::where('category', 'mixed')->count(),
        ];

        return Inertia::render('Sports/Index', [
            'sports' => $sports,
            'filters' => [
                'search' => $request->get('search', ''),
                'category' => $request->get('category', ''),
                'phase' => $phase,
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
        return Inertia::render('Sports/Create');
    }

    /**
     * Store a new sport.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:100',
            'category' => 'required|in:male,female,mixed',
            'max_players' => 'required|integer|min:1|max:200',
            'quota_male' => 'required|integer|min:0|max:200',
            'quota_female' => 'required|integer|min:0|max:200',
            'managers' => 'required|integer|min:0|max:10',
            'description' => 'nullable|string|max:1000',
            'venue' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive',
            'phase' => 'required|integer|in:1,2',
        ]);

        Sport::create($validated);

        return redirect()->route('sports.index')->with('success', 'Sport created successfully.');
    }

    /**
     * Show edit form.
     */
    public function edit(Sport $sport): Response
    {
        return Inertia::render('Sports/Edit', [
            'sport' => [
                'id' => $sport->id,
                'name' => $sport->name,
                'icon' => $sport->icon,
                'category' => $sport->category,
                'max_players' => $sport->max_players,
                'quota_male' => $sport->quota_male,
                'quota_female' => $sport->quota_female,
                'managers' => $sport->managers,
                'description' => $sport->description,
                'venue' => $sport->venue,
                'status' => $sport->status,
                'phase' => $sport->phase,
            ],
        ]);
    }

    /**
     * Update existing sport.
     */
    public function update(Request $request, Sport $sport): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:100',
            'category' => 'required|in:male,female,mixed',
            'max_players' => 'required|integer|min:1|max:200',
            'quota_male' => 'required|integer|min:0|max:200',
            'quota_female' => 'required|integer|min:0|max:200',
            'managers' => 'required|integer|min:0|max:10',
            'description' => 'nullable|string|max:1000',
            'venue' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive',
            'phase' => 'required|integer|in:1,2',
        ]);

        $sport->update($validated);

        return redirect()->route('sports.index')->with('success', 'Sport updated successfully.');
    }

    /**
     * Delete a sport.
     */
    public function destroy(Sport $sport): RedirectResponse
    {
        $sport->delete();

        return redirect()->route('sports.index')->with('success', 'Sport deleted successfully.');
    }
}
