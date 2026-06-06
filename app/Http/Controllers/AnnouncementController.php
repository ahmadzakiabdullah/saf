<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Role;
use App\Models\User;
use App\Notifications\AnnouncementNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnnouncementController extends Controller
{
    /**
     * List announcements for current user.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $announcements = Announcement::active()
            ->forUser($user)
            ->with('author:id,name,avatar')
            ->withCount('readers')
            ->orderByDesc('is_pinned')
            ->latest('published_at')
            ->paginate(10)
            ->through(function ($a) use ($user) {
                return [
                    'id' => $a->id,
                    'title' => $a->title,
                    'body' => $a->body,
                    'priority' => $a->priority,
                    'priority_color' => $a->priority_color,
                    'is_pinned' => $a->is_pinned,
                    'author' => $a->author ? [
                        'name' => $a->author->name,
                        'avatar' => $a->author->avatar_url,
                    ] : null,
                    'target_roles' => $a->target_roles,
                    'readers_count' => $a->readers_count,
                    'is_read' => $a->isReadBy($user),
                    'published_at' => $a->published_at?->format('d M Y, H:i'),
                    'published_ago' => $a->published_at?->diffForHumans(),
                    'expires_at' => $a->expires_at?->format('d M Y, H:i'),
                ];
            });

        return Inertia::render('Announcements/Index', [
            'announcements' => $announcements,
        ]);
    }

    /**
     * Show single announcement.
     */
    public function show(Request $request, Announcement $announcement)
    {
        $announcement->markAsReadBy($request->user());

        $announcement->load('author:id,name,avatar');

        return Inertia::render('Announcements/Show', [
            'announcement' => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'body' => $announcement->body,
                'priority' => $announcement->priority,
                'priority_color' => $announcement->priority_color,
                'is_pinned' => $announcement->is_pinned,
                'author' => $announcement->author ? [
                    'name' => $announcement->author->name,
                    'avatar' => $announcement->author->avatar_url,
                ] : null,
                'target_roles' => $announcement->target_roles,
                'published_at' => $announcement->published_at?->format('d M Y, H:i'),
                'published_ago' => $announcement->published_at?->diffForHumans(),
                'expires_at' => $announcement->expires_at?->format('d M Y, H:i'),
                'created_at' => $announcement->created_at->format('d M Y, H:i'),
            ],
        ]);
    }

    /**
     * Create form (admin).
     */
    public function create()
    {
        return Inertia::render('Announcements/Create', [
            'roles' => Role::orderBy('display_name')->get()->map(fn ($r) => [
                'name' => $r->name,
                'display_name' => $r->display_name,
            ]),
        ]);
    }

    /**
     * Store announcement + notify targeted users.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'priority' => 'required|in:low,normal,high,urgent',
            'target_roles' => 'nullable|array',
            'target_roles.*' => 'string|exists:roles,name',
            'is_pinned' => 'boolean',
            'publish_now' => 'boolean',
            'expires_at' => 'nullable|date|after:now',
        ]);

        $announcement = Announcement::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'body' => $validated['body'],
            'priority' => $validated['priority'],
            'target_roles' => $validated['target_roles'] ?? null,
            'is_pinned' => $validated['is_pinned'] ?? false,
            'published_at' => ($validated['publish_now'] ?? true) ? now() : null,
            'expires_at' => $validated['expires_at'] ?? null,
        ]);

        // Notify targeted users
        if ($announcement->isPublished()) {
            $this->notifyUsers($announcement);
        }

        return redirect()->route('announcements.index')
            ->with('success', 'Announcement published successfully.');
    }

    /**
     * Edit form (admin).
     */
    public function edit(Announcement $announcement)
    {
        return Inertia::render('Announcements/Edit', [
            'announcement' => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'body' => $announcement->body,
                'priority' => $announcement->priority,
                'target_roles' => $announcement->target_roles ?? [],
                'is_pinned' => $announcement->is_pinned,
                'published_at' => $announcement->published_at?->toISOString(),
                'expires_at' => $announcement->expires_at?->format('Y-m-d\TH:i'),
            ],
            'roles' => Role::orderBy('display_name')->get()->map(fn ($r) => [
                'name' => $r->name,
                'display_name' => $r->display_name,
            ]),
        ]);
    }

    /**
     * Update announcement.
     */
    public function update(Request $request, Announcement $announcement)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'priority' => 'required|in:low,normal,high,urgent',
            'target_roles' => 'nullable|array',
            'target_roles.*' => 'string|exists:roles,name',
            'is_pinned' => 'boolean',
            'expires_at' => 'nullable|date',
        ]);

        $wasPublished = $announcement->isPublished();

        $announcement->update($validated);

        // Publish if not yet published
        if (!$wasPublished && $request->boolean('publish_now')) {
            $announcement->update(['published_at' => now()]);
            $this->notifyUsers($announcement);
        }

        return redirect()->route('announcements.index')
            ->with('success', 'Announcement updated.');
    }

    /**
     * Delete announcement.
     */
    public function destroy(Announcement $announcement)
    {
        $announcement->delete();

        return redirect()->route('announcements.index')
            ->with('success', 'Announcement deleted.');
    }

    /**
     * Mark announcement as read.
     */
    public function markAsRead(Request $request, Announcement $announcement)
    {
        $announcement->markAsReadBy($request->user());

        if ($request->wantsJson()) {
            return response()->json(['success' => true]);
        }

        return back();
    }

    // ─── Helpers ─────────────────────────────────────────

    private function notifyUsers(Announcement $announcement): void
    {
        $query = User::where('status', 'active');

        if ($announcement->target_roles && count($announcement->target_roles) > 0) {
            $query->whereHas('roles', function ($q) use ($announcement) {
                $q->whereIn('name', $announcement->target_roles);
            });
        }

        $users = $query->get();

        foreach ($users as $user) {
            $user->notify(new AnnouncementNotification($announcement));
        }
    }
}
