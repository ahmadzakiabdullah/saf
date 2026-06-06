<?php

namespace Database\Seeders;

use App\Models\Edition;
use App\Models\Faculty;
use App\Models\Participation;
use App\Models\Sport;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ParticipationSeeder extends Seeder
{
    public function run(): void
    {
        // Get the active edition
        $edition = Edition::where('status', 'active')->first();

        if (!$edition) {
            $this->command->error('No active edition found. Please create/activate an edition first.');
            return;
        }

        $faculties = Faculty::where('status', 'active')->get();
        $sports = Sport::where('status', 'active')->get();

        if ($faculties->isEmpty() || $sports->isEmpty()) {
            $this->command->error('No active faculties or sports found.');
            return;
        }

        $statuses = ['draft', 'submitted', 'approved'];
        $created = 0;

        foreach ($faculties as $faculty) {
            // Each faculty participates in a random selection of sports (70-100%)
            $selectedSports = $sports->random(rand((int) ceil($sports->count() * 0.7), $sports->count()));

            foreach ($selectedSports as $sport) {
                // Skip if participation already exists
                $exists = Participation::where('faculty_id', $faculty->id)
                    ->where('edition_id', $edition->id)
                    ->where('sport_id', $sport->id)
                    ->exists();

                if ($exists) {
                    continue;
                }

                $status = $statuses[array_rand($statuses)];
                $slug = Str::slug($sport->name . '-' . $sport->category);

                Participation::create([
                    'faculty_id' => $faculty->id,
                    'edition_id' => $edition->id,
                    'sport_id' => $sport->id,
                    'slug' => $slug,
                    'status' => $status,
                    'submitted_at' => $status !== 'draft' ? now()->subDays(rand(1, 14)) : null,
                    'approved_at' => $status === 'approved' ? now()->subDays(rand(0, 7)) : null,
                ]);

                $created++;
            }
        }

        $this->command->info("Created {$created} participation records for edition: {$edition->name}");
    }
}
