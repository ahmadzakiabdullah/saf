<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();       // e.g. "admin", "editor"
            $table->string('display_name');          // e.g. "Administrator", "Editor"
            $table->text('description')->nullable();
            $table->boolean('is_system')->default(false); // Prevent deletion of system roles
            $table->timestamps();
        });

        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();       // e.g. "users.create"
            $table->string('display_name');          // e.g. "Create Users"
            $table->string('group');                 // e.g. "Users", "Settings"
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('role_permission', function (Blueprint $table) {
            $table->id();
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->foreignId('permission_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['role_id', 'permission_id']);
        });

        Schema::create('role_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['role_id', 'user_id']);
        });

        // Add avatar and soft deletes to users
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar')->nullable()->after('status');
            $table->softDeletes();
        });

        // --- Seed default roles ---
        $now = now();

        $adminRoleId = DB::table('roles')->insertGetId([
            'name' => 'admin',
            'display_name' => 'Administrator',
            'description' => 'Full system access',
            'is_system' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $userRoleId = DB::table('roles')->insertGetId([
            'name' => 'user',
            'display_name' => 'User',
            'description' => 'Regular user access',
            'is_system' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // --- Seed default permissions ---
        $groups = [
            'Users' => [
                'users.view'   => 'View Users',
                'users.create' => 'Create Users',
                'users.edit'   => 'Edit Users',
                'users.delete' => 'Delete Users',
                'users.import' => 'Import Users',
                'users.export' => 'Export Users',
            ],
            'Roles' => [
                'roles.view'   => 'View Roles',
                'roles.create' => 'Create Roles',
                'roles.edit'   => 'Edit Roles',
                'roles.delete' => 'Delete Roles',
            ],
            'Settings' => [
                'settings.general' => 'Manage General Settings',
                'settings.theme'   => 'Manage Theme',
                'settings.version' => 'View Version Info',
                'settings.backup'  => 'Backup & Restore',
            ],
            'Activity Logs' => [
                'activity-logs.view' => 'View Activity Logs',
            ],
        ];

        $permissionIds = [];
        foreach ($groups as $group => $permissions) {
            foreach ($permissions as $name => $displayName) {
                $permissionIds[$name] = DB::table('permissions')->insertGetId([
                    'name' => $name,
                    'display_name' => $displayName,
                    'group' => $group,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        // Admin gets ALL permissions
        foreach ($permissionIds as $permId) {
            DB::table('role_permission')->insert([
                'role_id' => $adminRoleId,
                'permission_id' => $permId,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        // User role gets view-only
        $userPerms = ['users.view', 'activity-logs.view', 'settings.version'];
        foreach ($userPerms as $permName) {
            if (isset($permissionIds[$permName])) {
                DB::table('role_permission')->insert([
                    'role_id' => $userRoleId,
                    'permission_id' => $permissionIds[$permName],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        // Assign existing users to roles based on current 'role' column
        $users = DB::table('users')->get();
        foreach ($users as $user) {
            $roleId = $user->role === 'admin' ? $adminRoleId : $userRoleId;
            DB::table('role_user')->insert([
                'role_id' => $roleId,
                'user_id' => $user->id,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn('avatar');
        });

        Schema::dropIfExists('role_user');
        Schema::dropIfExists('role_permission');
        Schema::dropIfExists('permissions');
        Schema::dropIfExists('roles');
    }
};
