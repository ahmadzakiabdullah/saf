<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $adminRole = DB::table('roles')->where('name', 'admin')->first();
        $userRole = DB::table('roles')->where('name', 'user')->first();

        $permissions = [
            ['name' => 'medals.view', 'display_name' => 'View Medal Tallies', 'group' => 'Medal Tallies'],
            ['name' => 'medals.manage', 'display_name' => 'Manage Medal Tallies', 'group' => 'Medal Tallies'],
        ];

        foreach ($permissions as $perm) {
            $permId = DB::table('permissions')->insertGetId([
                'name' => $perm['name'],
                'display_name' => $perm['display_name'],
                'group' => $perm['group'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Admin gets all permissions
            if ($adminRole) {
                DB::table('role_permission')->insert([
                    'role_id' => $adminRole->id,
                    'permission_id' => $permId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            // Regular user gets view permission only
            if ($userRole && $perm['name'] === 'medals.view') {
                DB::table('role_permission')->insert([
                    'role_id' => $userRole->id,
                    'permission_id' => $permId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        $permIds = DB::table('permissions')
            ->whereIn('name', ['medals.view', 'medals.manage'])
            ->pluck('id');

        DB::table('role_permission')->whereIn('permission_id', $permIds)->delete();
        DB::table('permissions')->whereIn('id', $permIds)->delete();
    }
};
