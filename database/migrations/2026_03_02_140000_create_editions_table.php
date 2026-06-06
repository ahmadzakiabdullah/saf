<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('editions', function (Blueprint $table) {
            $table->id();
            $table->string('name');                                    // e.g. SAF 2026
            $table->year('year');                                      // 2026
            $table->string('theme')->nullable();                       // optional theme/tagline
            $table->string('logo')->nullable();                        // optional edition logo
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->date('registration_start')->nullable();
            $table->date('registration_end')->nullable();
            $table->enum('status', ['upcoming', 'active', 'completed'])->default('upcoming');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // ─── Permissions ─────────────────────────────────
        $now = now();
        $adminRole = DB::table('roles')->where('name', 'admin')->first();
        $userRole = DB::table('roles')->where('name', 'user')->first();

        $permissions = [
            'editions.view' => 'View Editions',
            'editions.create' => 'Create Editions',
            'editions.edit' => 'Edit Editions',
            'editions.delete' => 'Delete Editions',
        ];

        foreach ($permissions as $name => $displayName) {
            $permId = DB::table('permissions')->insertGetId([
                'name' => $name,
                'display_name' => $displayName,
                'group' => 'Editions',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            if ($adminRole) {
                DB::table('role_permission')->insert([
                    'role_id' => $adminRole->id,
                    'permission_id' => $permId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if ($userRole && $name === 'editions.view') {
                DB::table('role_permission')->insert([
                    'role_id' => $userRole->id,
                    'permission_id' => $permId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        $permissions = ['editions.view', 'editions.create', 'editions.edit', 'editions.delete'];
        $permIds = DB::table('permissions')->whereIn('name', $permissions)->pluck('id');
        DB::table('role_permission')->whereIn('permission_id', $permIds)->delete();
        DB::table('permissions')->whereIn('id', $permIds)->delete();

        Schema::dropIfExists('editions');
    }
};
