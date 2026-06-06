<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    /**
     * List all roles.
     */
    public function index(): Response
    {
        $roles = Role::withCount(['users', 'permissions'])
            ->orderBy('name')
            ->get()
            ->map(fn (Role $role) => [
                'id'               => $role->id,
                'name'             => $role->name,
                'display_name'     => $role->display_name,
                'description'      => $role->description,
                'is_system'        => $role->is_system,
                'users_count'      => $role->users_count,
                'permissions_count' => $role->permissions_count,
                'created_at'       => $role->created_at->toISOString(),
            ]);

        return Inertia::render('Users/Roles/Index', [
            'roles' => $roles,
        ]);
    }

    /**
     * Show form to create a new role.
     */
    public function create(): Response
    {
        return Inertia::render('Users/Roles/Create', [
            'permissionGroups' => Permission::allGrouped(),
        ]);
    }

    /**
     * Store a new role.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name'         => ['required', 'string', 'max:50', 'unique:roles', 'regex:/^[a-z0-9_-]+$/'],
            'display_name' => ['required', 'string', 'max:100'],
            'description'  => ['nullable', 'string', 'max:500'],
            'permissions'  => ['array'],
            'permissions.*' => ['exists:permissions,id'],
        ]);

        $role = Role::create([
            'name'         => $request->name,
            'display_name' => $request->display_name,
            'description'  => $request->description,
        ]);

        if ($request->has('permissions')) {
            $role->permissions()->sync($request->permissions);
        }

        return redirect()->route('roles.index')->with('success', "Role '{$role->display_name}' created successfully.");
    }

    /**
     * Show form to edit a role.
     */
    public function edit(Role $role): Response
    {
        return Inertia::render('Users/Roles/Edit', [
            'role' => [
                'id'           => $role->id,
                'name'         => $role->name,
                'display_name' => $role->display_name,
                'description'  => $role->description,
                'is_system'    => $role->is_system,
                'permissions'  => $role->permissions->pluck('id')->toArray(),
            ],
            'permissionGroups' => Permission::allGrouped(),
        ]);
    }

    /**
     * Update a role.
     */
    public function update(Request $request, Role $role): RedirectResponse
    {
        $request->validate([
            'display_name' => ['required', 'string', 'max:100'],
            'description'  => ['nullable', 'string', 'max:500'],
            'permissions'  => ['array'],
            'permissions.*' => ['exists:permissions,id'],
        ]);

        $data = [
            'display_name' => $request->display_name,
            'description'  => $request->description,
        ];

        // Only allow changing name for non-system roles
        if (!$role->is_system) {
            $request->validate([
                'name' => ['required', 'string', 'max:50', 'unique:roles,name,' . $role->id, 'regex:/^[a-z0-9_-]+$/'],
            ]);
            $data['name'] = $request->name;
        }

        $role->update($data);
        $role->permissions()->sync($request->permissions ?? []);

        return redirect()->route('roles.index')->with('success', "Role '{$role->display_name}' updated successfully.");
    }

    /**
     * Delete a role.
     */
    public function destroy(Role $role): RedirectResponse
    {
        if ($role->is_system) {
            return back()->with('error', 'System roles cannot be deleted.');
        }

        if ($role->users()->count() > 0) {
            return back()->with('error', "Cannot delete role '{$role->display_name}': it has {$role->users()->count()} users assigned.");
        }

        $name = $role->display_name;
        $role->permissions()->detach();
        $role->delete();

        return redirect()->route('roles.index')->with('success', "Role '{$name}' deleted.");
    }
}
