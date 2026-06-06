<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ─── Add faculty_id to users ─────────────────────
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('faculty_id')->nullable()->after('status')->constrained('faculties')->nullOnDelete();
        });

        // ─── Create Faculty Manager & Faculty Dean roles ─
        $now = now();

        $managerRoleId = DB::table('roles')->insertGetId([
            'name' => 'faculty-manager',
            'display_name' => 'Faculty Manager',
            'description' => 'Manages faculty sports: register athletes, officials, verify sport participation',
            'is_system' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $deanRoleId = DB::table('roles')->insertGetId([
            'name' => 'faculty-dean',
            'display_name' => 'Faculty Dean',
            'description' => 'Approves sport submissions made by the faculty manager',
            'is_system' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // ─── Permissions for Faculty Manager ─────────────
        $managerPermissions = [
            'Registrations' => [
                'registrations.view' => 'View Registrations',
                'registrations.create' => 'Create Registrations',
                'registrations.edit' => 'Edit Registrations',
                'registrations.submit' => 'Submit Registrations',
            ],
            'Athletes' => [
                'athletes.view' => 'View Athletes',
                'athletes.create' => 'Register Athletes',
                'athletes.edit' => 'Edit Athletes',
                'athletes.delete' => 'Remove Athletes',
            ],
            'Officials' => [
                'officials.view' => 'View Officials',
                'officials.create' => 'Register Officials',
                'officials.edit' => 'Edit Officials',
                'officials.delete' => 'Remove Officials',
            ],
        ];

        // Dean only has approval permissions
        $deanPermissions = [
            'Approvals' => [
                'approvals.view' => 'View Pending Approvals',
                'approvals.approve' => 'Approve Submissions',
                'approvals.reject' => 'Reject Submissions',
            ],
        ];

        $adminRole = DB::table('roles')->where('name', 'admin')->first();
        $allPermIds = [];

        // Insert Manager permissions
        foreach ($managerPermissions as $group => $permissions) {
            foreach ($permissions as $name => $displayName) {
                $permId = DB::table('permissions')->insertGetId([
                    'name' => $name,
                    'display_name' => $displayName,
                    'group' => $group,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                $allPermIds[] = $permId;

                // Assign to Faculty Manager role
                DB::table('role_permission')->insert([
                    'role_id' => $managerRoleId,
                    'permission_id' => $permId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                // Admin gets all permissions too
                if ($adminRole) {
                    DB::table('role_permission')->insert([
                        'role_id' => $adminRole->id,
                        'permission_id' => $permId,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }

        // Insert Dean permissions
        foreach ($deanPermissions as $group => $permissions) {
            foreach ($permissions as $name => $displayName) {
                $permId = DB::table('permissions')->insertGetId([
                    'name' => $name,
                    'display_name' => $displayName,
                    'group' => $group,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                $allPermIds[] = $permId;

                // Assign to Faculty Dean role
                DB::table('role_permission')->insert([
                    'role_id' => $deanRoleId,
                    'permission_id' => $permId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                // Admin gets all permissions too
                if ($adminRole) {
                    DB::table('role_permission')->insert([
                        'role_id' => $adminRole->id,
                        'permission_id' => $permId,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }

        // ─── Give both roles basic view permissions ──────
        $viewPerms = DB::table('permissions')
            ->whereIn('name', [
                'faculties.view',
                'sports.view',
                'editions.view',
            ])
            ->pluck('id');

        foreach ($viewPerms as $permId) {
            foreach ([$managerRoleId, $deanRoleId] as $roleId) {
                DB::table('role_permission')->insertOrIgnore([
                    'role_id' => $roleId,
                    'permission_id' => $permId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        // Remove permissions
        $permissions = [
            'registrations.view', 'registrations.create', 'registrations.edit', 'registrations.submit',
            'athletes.view', 'athletes.create', 'athletes.edit', 'athletes.delete',
            'officials.view', 'officials.create', 'officials.edit', 'officials.delete',
            'approvals.view', 'approvals.approve', 'approvals.reject',
        ];

        $permIds = DB::table('permissions')->whereIn('name', $permissions)->pluck('id');
        DB::table('role_permission')->whereIn('permission_id', $permIds)->delete();
        DB::table('permissions')->whereIn('id', $permIds)->delete();

        // Remove roles
        $roleIds = DB::table('roles')->whereIn('name', ['faculty-manager', 'faculty-dean'])->pluck('id');
        DB::table('role_user')->whereIn('role_id', $roleIds)->delete();
        DB::table('role_permission')->whereIn('role_id', $roleIds)->delete();
        DB::table('roles')->whereIn('id', $roleIds)->delete();

        // Remove faculty_id from users
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['faculty_id']);
            $table->dropColumn('faculty_id');
        });
    }
};
