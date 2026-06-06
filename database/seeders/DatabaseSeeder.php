<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin',
            'username' => 'admin',
            'email' => 'admin@saf.test',
            'role' => 'admin',
        ]);

        User::factory()->create([
            'name' => 'User',
            'username' => 'user',
            'email' => 'user@saf.test',
            'role' => 'user',
        ]);

        User::factory()->create([
            'name' => 'Ahmad Zaki',
            'username' => 'ahmadzaki',
            'email' => 'ahmadzaki@utem.edu.my',
            'role' => 'admin',
        ]);

        User::factory()->create([
            'name' => 'Suspended User',
            'username' => 'suspended',
            'email' => 'suspended@saf.test',
            'role' => 'user',
            'status' => 'suspended',
        ]);
    }
}
