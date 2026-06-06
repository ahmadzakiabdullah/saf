<?php

namespace Database\Seeders;

use App\Models\GameMatch;
use App\Models\Sport;
use Illuminate\Database\Seeder;

class MatchScheduleSeeder extends Seeder
{
    /**
     * Seed match dates and times for 9-a-Side Hockey (Female).
     * Spreads 10 group matches across 5 days, 2 matches per day.
     */
    public function run(): void
    {
        $sport = Sport::where('name', 'like', '%hockey%')
            ->where('category', 'female')
            ->first();

        if (!$sport) {
            $this->command->warn('9-a-Side Hockey (Female) sport not found.');
            return;
        }

        $matches = GameMatch::where('sport_id', $sport->id)
            ->where('round', 'group')
            ->orderBy('match_number')
            ->get();

        if ($matches->isEmpty()) {
            $this->command->warn('No matches found for this sport.');
            return;
        }

        // Schedule: 2 matches per day, starting 10 Mar 2026
        // Timeslots: 08:30 and 10:30
        $schedule = [
            // Day 1 — 10 Mar 2026
            ['date' => '2026-03-10', 'time' => '08:30'],
            ['date' => '2026-03-10', 'time' => '10:30'],
            // Day 2 — 11 Mar 2026
            ['date' => '2026-03-11', 'time' => '08:30'],
            ['date' => '2026-03-11', 'time' => '10:30'],
            // Day 3 — 12 Mar 2026
            ['date' => '2026-03-12', 'time' => '08:30'],
            ['date' => '2026-03-12', 'time' => '10:30'],
            // Day 4 — 13 Mar 2026
            ['date' => '2026-03-13', 'time' => '08:30'],
            ['date' => '2026-03-13', 'time' => '10:30'],
            // Day 5 — 14 Mar 2026
            ['date' => '2026-03-14', 'time' => '08:30'],
            ['date' => '2026-03-14', 'time' => '10:30'],
        ];

        foreach ($matches as $index => $match) {
            if (!isset($schedule[$index])) break;

            $match->update([
                'match_date' => $schedule[$index]['date'],
                'match_time' => $schedule[$index]['time'],
            ]);
        }

        $this->command->info("Seeded {$matches->count()} match schedules for {$sport->name} ({$sport->category}).");
    }
}
