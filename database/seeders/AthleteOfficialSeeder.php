<?php

namespace Database\Seeders;

use App\Models\Athlete;
use App\Models\Official;
use App\Models\Participation;
use Illuminate\Database\Seeder;

class AthleteOfficialSeeder extends Seeder
{
    /**
     * Malay-style realistic names for dummy data.
     */
    private array $maleFirstNames = [
        'Ahmad', 'Muhammad', 'Mohd', 'Amir', 'Hafiz', 'Faiz', 'Irfan', 'Izzat',
        'Haziq', 'Syafiq', 'Danial', 'Arif', 'Farhan', 'Hakim', 'Imran', 'Luqman',
        'Nabil', 'Qayyum', 'Rizal', 'Safwan', 'Shahril', 'Zulkifli', 'Azlan', 'Hakimi',
        'Khairul', 'Afif', 'Firdaus', 'Haris', 'Iskandar', 'Jazlan', 'Kamarul', 'Lokman',
        'Muzammil', 'Nazrin', 'Omar', 'Putra', 'Razak', 'Suffian', 'Taufiq', 'Umar',
        'Wan', 'Yusof', 'Zaidi', 'Aidil', 'Bakri', 'Danish', 'Ehsan', 'Fikri',
    ];

    private array $femaleFirstNames = [
        'Nur', 'Siti', 'Aisyah', 'Fatimah', 'Aminah', 'Syahirah', 'Nabilah', 'Hanis',
        'Izzah', 'Liyana', 'Maisarah', 'Nabila', 'Puteri', 'Qistina', 'Raihana', 'Sarah',
        'Husna', 'Athirah', 'Balqis', 'Diana', 'Elina', 'Farah', 'Hana', 'Irdina',
        'Jasmine', 'Khairina', 'Laila', 'Maryam', 'Nadhirah', 'Nurin', 'Rina', 'Sofea',
        'Tengku', 'Umairah', 'Wardina', 'Yasmin', 'Zahra', 'Adlina', 'Batrisyia', 'Dahlia',
        'Emma', 'Fatin', 'Hidayah', 'Iman', 'Julia', 'Kamilia', 'Lily', 'Melisa',
    ];

    private array $lastNames = [
        'Abdullah', 'Ahmad', 'Ali', 'Hassan', 'Ibrahim', 'Ismail', 'Karim', 'Latif',
        'Mohamed', 'Noor', 'Omar', 'Rahman', 'Razak', 'Said', 'Yusof', 'Zainal',
        'Aziz', 'Bakar', 'Daud', 'Ghani', 'Hamid', 'Jalil', 'Khalid', 'Mansor',
        'Nasir', 'Othman', 'Rahim', 'Salleh', 'Tahir', 'Wahab', 'Zakaria', 'Amin',
    ];

    private array $officialPositions = ['Manager', 'Coach', 'Assistant Coach', 'Trainer', 'Physiotherapist'];

    private int $nameCounter = 0;

    public function run(): void
    {
        $participations = Participation::where('status', 'approved')
            ->with('sport')
            ->get();

        if ($participations->isEmpty()) {
            $this->command->error('No approved participations found.');
            return;
        }

        $totalAthletes = 0;
        $totalOfficials = 0;

        foreach ($participations as $participation) {
            $sport = $participation->sport;

            // Skip if already has athletes/officials
            if ($participation->athletes()->count() > 0 || $participation->officials()->count() > 0) {
                continue;
            }

            // ─── Seed Athletes ───────────────────────────────
            $maleQuota = $sport->quota_male;
            $femaleQuota = $sport->quota_female;

            // For E-Sports (quota_male=0, quota_female=0, but max_players > 0), fill with mixed
            if ($maleQuota === 0 && $femaleQuota === 0 && $sport->max_players > 0) {
                $maleQuota = (int) ceil($sport->max_players / 2);
                $femaleQuota = $sport->max_players - $maleQuota;
            }

            // Male athletes
            for ($i = 0; $i < $maleQuota; $i++) {
                Athlete::create([
                    'participation_id' => $participation->id,
                    'name' => $this->generateName('male'),
                    'matric_no' => $this->generateMatricNo(),
                    'gender' => 'male',
                    'phone' => $this->generatePhone(),
                    'email' => $this->generateEmail(),
                    'ic_number' => $this->generateIC('male'),
                    'status' => 'active',
                ]);
                $totalAthletes++;
            }

            // Female athletes
            for ($i = 0; $i < $femaleQuota; $i++) {
                Athlete::create([
                    'participation_id' => $participation->id,
                    'name' => $this->generateName('female'),
                    'matric_no' => $this->generateMatricNo(),
                    'gender' => 'female',
                    'phone' => $this->generatePhone(),
                    'email' => $this->generateEmail(),
                    'ic_number' => $this->generateIC('female'),
                    'status' => 'active',
                ]);
                $totalAthletes++;
            }

            // ─── Seed Officials ──────────────────────────────
            $managersCount = $sport->managers;
            for ($i = 0; $i < $managersCount; $i++) {
                $gender = $i % 2 === 0 ? 'male' : 'female';
                $position = $this->officialPositions[$i] ?? 'Official';

                Official::create([
                    'participation_id' => $participation->id,
                    'name' => $this->generateName($gender),
                    'position' => $position,
                    'phone' => $this->generatePhone(),
                    'email' => $this->generateEmail(),
                    'ic_number' => $this->generateIC($gender),
                ]);
                $totalOfficials++;
            }
        }

        $this->command->info("Created {$totalAthletes} athletes and {$totalOfficials} officials across {$participations->count()} approved participations.");
    }

    // ─── Helper Methods ──────────────────────────────────

    private function generateName(string $gender): string
    {
        $this->nameCounter++;
        $firstNames = $gender === 'male' ? $this->maleFirstNames : $this->femaleFirstNames;
        $first = $firstNames[array_rand($firstNames)];
        $last = $this->lastNames[array_rand($this->lastNames)];

        // Add bin/binti for Malay names
        $connector = $gender === 'male' ? 'bin' : 'binti';

        return "{$first} {$connector} {$last}";
    }

    private function generateMatricNo(): string
    {
        $prefix = ['B', 'C', 'D', 'A'][rand(0, 3)];
        $year = rand(22, 25);
        $seq = str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);

        return "{$prefix}{$year}{$seq}";
    }

    private function generatePhone(): string
    {
        $prefixes = ['011', '012', '013', '014', '016', '017', '018', '019'];
        $prefix = $prefixes[array_rand($prefixes)];
        $number = str_pad(rand(1000000, 99999999), 8, '0', STR_PAD_LEFT);

        return "{$prefix}-{$number}";
    }

    private function generateEmail(): string
    {
        $this->nameCounter++;
        $user = 'student' . $this->nameCounter . rand(10, 99);

        return "{$user}@student.utem.edu.my";
    }

    private function generateIC(string $gender): string
    {
        // Malaysian IC: YYMMDD-PB-NNNG (G: odd=male, even=female)
        $year = str_pad(rand(0, 6), 2, '0', STR_PAD_LEFT); // 2000-2006
        $month = str_pad(rand(1, 12), 2, '0', STR_PAD_LEFT);
        $day = str_pad(rand(1, 28), 2, '0', STR_PAD_LEFT);
        $state = str_pad(rand(1, 14), 2, '0', STR_PAD_LEFT);
        $seq = str_pad(rand(0, 999), 3, '0', STR_PAD_LEFT);
        $last = $gender === 'male' ? rand(0, 4) * 2 + 1 : rand(0, 4) * 2;

        return "{$year}{$month}{$day}{$state}{$seq}{$last}";
    }
}
