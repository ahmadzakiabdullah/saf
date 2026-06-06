<?php

namespace Database\Seeders;

use App\Models\Faculty;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class FacultyUserSeeder extends Seeder
{
    public function run(): void
    {
        $managerRole = Role::where('name', 'faculty-manager')->first();
        $deanRole = Role::where('name', 'faculty-dean')->first();

        if (!$managerRole || !$deanRole) {
            $this->command->error('faculty-manager or faculty-dean role not found. Run migrations first.');
            return;
        }

        $faculties = Faculty::all();

        foreach ($faculties as $faculty) {
            $code = strtolower($faculty->short_name);

            // Create Manager
            $manager = User::factory()->create([
                'name'       => "Manager {$faculty->short_name}",
                'username'   => "manager.{$code}",
                'email'      => "manager.{$code}@utem.edu.my",
                'password'   => Hash::make('password'),
                'role'       => 'user',
                'status'     => 'active',
                'faculty_id' => $faculty->id,
            ]);
            $manager->roles()->sync([$managerRole->id]);

            // Update faculty manager_id
            $faculty->update(['manager_id' => $manager->id]);

            // Create Dean
            $dean = User::factory()->create([
                'name'       => "Dean {$faculty->short_name}",
                'username'   => "dean.{$code}",
                'email'      => "dean.{$code}@utem.edu.my",
                'password'   => Hash::make('password'),
                'role'       => 'user',
                'status'     => 'active',
                'faculty_id' => $faculty->id,
            ]);
            $dean->roles()->sync([$deanRole->id]);

            $this->command->info("Created manager & dean for {$faculty->short_name}");
        }

        $this->command->info("Total: {$faculties->count()} faculties × 2 = " . ($faculties->count() * 2) . ' users created.');
    }
}
