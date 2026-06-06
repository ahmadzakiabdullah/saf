<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        // Get admin role ID
        $adminRole = DB::table('roles')->where('name', 'admin')->first();
        $userRole = DB::table('roles')->where('name', 'user')->first();

        $groups = [
            'Faculties' => [
                'faculties.view' => 'View Faculties',
                'faculties.create' => 'Create Faculties',
                'faculties.edit' => 'Edit Faculties',
                'faculties.delete' => 'Delete Faculties',
            ],
            'Sports' => [
                'sports.view' => 'View Sports',
                'sports.create' => 'Create Sports',
                'sports.edit' => 'Edit Sports',
                'sports.delete' => 'Delete Sports',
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

                // Admin gets all new permissions
                if ($adminRole) {
                    DB::table('role_permission')->insert([
                        'role_id' => $adminRole->id,
                        'permission_id' => $permId,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }

                // User role gets view-only for faculties and sports
                if ($userRole && str_ends_with($name, '.view')) {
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
            'faculties.view', 'faculties.create', 'faculties.edit', 'faculties.delete',
            'sports.view', 'sports.create', 'sports.edit', 'sports.delete',
        ];

        $permIds = DB::table('permissions')->whereIn('name', $permissions)->pluck('id');

        DB::table('role_permission')->whereIn('permission_id', $permIds)->delete();
        DB::table('permissions')->whereIn('id', $permIds)->delete();
    }
};
