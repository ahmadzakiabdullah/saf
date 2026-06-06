<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        // Get roles
        $adminRole = DB::table('roles')->where('name', 'admin')->first();
        $userRole = DB::table('roles')->where('name', 'user')->first();

        $groups = [
            'Matches' => [
                'matches.view' => 'View Matches',
                'matches.create' => 'Create Matches',
                'matches.edit' => 'Edit Matches',
                'matches.manage-results' => 'Manage Match Results',
            ],
        ];

        foreach ($groups as $group => $permissions) {
            foreach ($permissions as $name => $displayName) {
                $permId = DB::table('permissions')->insertGetId([
                    'name' => $name,
                    'display_name' => $displayName,
                    'group' => $group,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                // Admin gets all match permissions
                if ($adminRole) {
                    DB::table('role_permission')->insert([
                        'role_id' => $adminRole->id,
                        'permission_id' => $permId,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }

                // User role gets view-only
                if ($userRole && $name === 'matches.view') {
                    DB::table('role_permission')->insert([
                        'role_id' => $userRole->id,
                        'permission_id' => $permId,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        $permissions = [
            'matches.view', 'matches.create', 'matches.edit', 'matches.manage-results',
        ];

        $permIds = DB::table('permissions')->whereIn('name', $permissions)->pluck('id');

        DB::table('role_permission')->whereIn('permission_id', $permIds)->delete();
        DB::table('permissions')->whereIn('id', $permIds)->delete();
    }
};
