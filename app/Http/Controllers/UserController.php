<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Faculty;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class UserController extends Controller
{
    /**
     * List users with filters and search.
     */
    public function index(Request $request): Response
    {
        $query = User::with(['roles', 'faculty'])->orderByDesc('created_at');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $roleName = $request->input('role');
            $query->whereHas('roles', fn ($q) => $q->where('name', $roleName));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }

        $users = $query->paginate(20)->withQueryString();

        $users->through(fn (User $user) => [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->roles->first()?->name ?? 'user',
            'roles' => $user->roles->pluck('name')->toArray(),
            'status' => $user->status,
            'avatar' => $user->avatar_url,
            'faculty' => $user->faculty ? [
                'id' => $user->faculty->id,
                'name' => $user->faculty->name,
                'short_name' => $user->faculty->short_name,
            ] : null,
            'email_verified_at' => $user->email_verified_at?->toISOString(),
            'created_at' => $user->created_at->toISOString(),
            'deleted_at' => $user->deleted_at?->toISOString(),
        ]);

        return Inertia::render('Users/Index', [
            'users' => $users,
            'filters' => $request->only(['search', 'role', 'status', 'trashed']),
            'roles' => Role::select('id', 'name', 'display_name')->get(),
        ]);
    }

    /**
     * Show form to create a new user.
     */
    public function create(): Response
    {
        return Inertia::render('Users/Create', [
            'roles' => Role::select('id', 'name', 'display_name')->get(),
            'faculties' => Faculty::select('id', 'name', 'short_name')->orderBy('name')->get(),
        ]);
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'unique:users'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', Password::defaults(), 'confirmed'],
            'roles'    => ['required', 'array', 'min:1'],
            'roles.*'  => ['exists:roles,id'],
            'status'     => ['required', 'in:active,suspended'],
            'avatar'     => ['nullable', 'image', 'max:2048'],
            'faculty_id' => ['nullable', 'exists:faculties,id'],
        ]);

        $data = [
            'name'       => $request->name,
            'username'   => $request->username,
            'email'      => $request->email,
            'password'   => Hash::make($request->password),
            'role'       => Role::find($request->roles[0])?->name ?? 'user',
            'status'     => $request->status,
            'faculty_id' => $request->faculty_id,
        ];

        if ($request->hasFile('avatar')) {
            $data['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        $user = User::create($data);
        $user->roles()->sync($request->roles);

        return redirect()->route('users.index')->with('success', "User {$user->name} created successfully.");
    }

    /**
     * Show form to edit a user.
     */
    public function edit(User $user): Response
    {
        $user->load('roles');

        return Inertia::render('Users/Edit', [
            'user' => [
                'id'       => $user->id,
                'name'     => $user->name,
                'username' => $user->username,
                'email'    => $user->email,
                'status'   => $user->status,
                'avatar'   => $user->avatar_url,
                'roles'    => $user->roles->pluck('id')->toArray(),
                'faculty_id' => $user->faculty_id,
                'email_verified_at' => $user->email_verified_at?->toISOString(),
                'created_at' => $user->created_at->toISOString(),
            ],
            'roles' => Role::select('id', 'name', 'display_name')->get(),
            'faculties' => Faculty::select('id', 'name', 'short_name')->orderBy('name')->get(),
        ]);
    }

    /**
     * Update an existing user.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', Rule::unique('users')->ignore($user->id)],
            'email'    => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => ['nullable', Password::defaults(), 'confirmed'],
            'roles'    => ['required', 'array', 'min:1'],
            'roles.*'  => ['exists:roles,id'],
            'status'     => ['required', 'in:active,suspended'],
            'avatar'     => ['nullable', 'image', 'max:2048'],
            'faculty_id' => ['nullable', 'exists:faculties,id'],
        ]);

        $data = [
            'name'       => $request->name,
            'username'   => $request->username,
            'email'      => $request->email,
            'role'       => Role::find($request->roles[0])?->name ?? $user->role,
            'status'     => $request->status,
            'faculty_id' => $request->faculty_id,
        ];

        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        if ($request->hasFile('avatar')) {
            // Delete old avatar
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
            }
            $data['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        $user->update($data);
        $user->roles()->sync($request->roles);

        return redirect()->route('users.index')->with('success', "User {$user->name} updated successfully.");
    }

    /**
     * Remove avatar from user.
     */
    public function removeAvatar(User $user): RedirectResponse
    {
        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
            $user->update(['avatar' => null]);
        }

        return back()->with('success', 'Avatar removed.');
    }

    /**
     * Soft delete a user.
     */
    public function destroy(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $name = $user->name;
        $user->delete();

        ActivityLog::log('deleted', $user, [
            'old' => ['name' => $name, 'email' => $user->email],
        ]);

        return redirect()->route('users.index')->with('success', "User {$name} has been deleted.");
    }

    /**
     * Restore a soft-deleted user.
     */
    public function restore(int $id): RedirectResponse
    {
        $user = User::onlyTrashed()->findOrFail($id);
        $user->restore();

        ActivityLog::log('restored', $user);

        return back()->with('success', "User {$user->name} has been restored.");
    }

    /**
     * Permanently delete a user.
     */
    public function forceDelete(int $id): RedirectResponse
    {
        $user = User::onlyTrashed()->findOrFail($id);
        $name = $user->name;

        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
        }
        $user->roles()->detach();
        $user->forceDelete();

        return back()->with('success', "User {$name} has been permanently deleted.");
    }

    /**
     * Toggle user status.
     */
    public function toggleStatus(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'You cannot change your own status.');
        }

        $newStatus = $user->status === 'active' ? 'suspended' : 'active';
        $user->update(['status' => $newStatus]);

        ActivityLog::log(
            $newStatus === 'suspended' ? 'suspended' : 'activated',
            $user,
            ['status' => $newStatus],
        );

        return back()->with('success', "User {$user->name} has been {$newStatus}.");
    }

    /**
     * Update user role (quick toggle from list).
     */
    public function updateRole(User $user, Request $request): RedirectResponse
    {
        $request->validate([
            'role' => ['required', 'in:admin,user'],
        ]);

        if ($user->id === auth()->id()) {
            return back()->with('error', 'You cannot change your own role.');
        }

        $oldRole = $user->role;
        $newRole = $request->input('role');

        $user->update(['role' => $newRole]);

        // Sync roles table too
        $role = Role::where('name', $newRole)->first();
        if ($role) {
            $user->roles()->sync([$role->id]);
        }

        ActivityLog::log('role_changed', $user, [
            'old' => ['role' => $oldRole],
            'new' => ['role' => $newRole],
        ]);

        return back()->with('success', "User {$user->name} role changed to {$newRole}.");
    }

    /**
     * Show user activity timeline.
     */
    public function activity(User $user): Response
    {
        $logs = ActivityLog::where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere(function ($q2) use ($user) {
                      $q2->where('subject_type', User::class)
                         ->where('subject_id', $user->id);
                  });
            })
            ->orderByDesc('created_at')
            ->paginate(30);

        $logs->through(fn ($log) => [
            'id'          => $log->id,
            'action'      => $log->action,
            'description' => $log->description,
            'properties'  => $log->properties,
            'ip_address'  => $log->ip_address,
            'created_at'  => $log->created_at->toISOString(),
            'created_at_human' => $log->created_at->diffForHumans(),
            'actor'       => $log->user ? [
                'id'   => $log->user->id,
                'name' => $log->user->name,
            ] : null,
        ]);

        return Inertia::render('Users/Activity', [
            'user' => [
                'id'     => $user->id,
                'name'   => $user->name,
                'username' => $user->username,
                'email'  => $user->email,
                'avatar' => $user->avatar_url,
            ],
            'logs' => $logs,
        ]);
    }

    /**
     * Export users as CSV.
     */
    public function export(Request $request): StreamedResponse
    {
        $users = User::with('roles')
            ->orderBy('name')
            ->get();

        return response()->streamDownload(function () use ($users) {
            $handle = fopen('php://output', 'w');

            // Header row
            fputcsv($handle, ['Name', 'Username', 'Email', 'Roles', 'Status', 'Email Verified', 'Joined']);

            foreach ($users as $user) {
                fputcsv($handle, [
                    $user->name,
                    $user->username,
                    $user->email,
                    $user->roles->pluck('name')->implode(', '),
                    $user->status,
                    $user->email_verified_at?->toDateString() ?? '',
                    $user->created_at->toDateString(),
                ]);
            }

            fclose($handle);
        }, 'users-' . now()->format('Y-m-d') . '.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * Import users from CSV.
     */
    public function import(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $file = $request->file('file');
        $handle = fopen($file->getPathname(), 'r');

        // Skip header
        $header = fgetcsv($handle);
        if (!$header) {
            fclose($handle);
            return back()->with('error', 'Invalid CSV file.');
        }

        $created = 0;
        $skipped = 0;
        $defaultRole = Role::where('name', 'user')->first();

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) < 3) {
                $skipped++;
                continue;
            }

            $name = trim($row[0] ?? '');
            $username = trim($row[1] ?? '');
            $email = trim($row[2] ?? '');

            if (!$name || !$username || !$email) {
                $skipped++;
                continue;
            }

            // Skip if username or email exists
            if (User::where('username', $username)->orWhere('email', $email)->exists()) {
                $skipped++;
                continue;
            }

            $user = User::create([
                'name'     => $name,
                'username' => $username,
                'email'    => $email,
                'password' => Hash::make(Str::random(16)), // Random secure password
                'role'     => 'user',
                'status'   => 'active',
            ]);

            if ($defaultRole) {
                $user->roles()->attach($defaultRole->id);
            }

            $created++;
        }

        fclose($handle);

        $message = "{$created} users imported successfully.";
        if ($skipped > 0) {
            $message .= " {$skipped} rows skipped (duplicate or invalid).";
        }

        return back()->with('success', $message);
    }
}
