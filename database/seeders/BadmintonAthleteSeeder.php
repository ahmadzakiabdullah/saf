<?php

namespace Database\Seeders;

use App\Models\Athlete;
use App\Models\Participation;
use Illuminate\Database\Seeder;

class BadmintonAthleteSeeder extends Seeder
{
    public function run(): void
    {
        // FTMK Badminton participation (ID 1)
        $participation = Participation::with('sport')->find(1);

        if (!$participation) {
            $this->command->warn('Participation ID 1 not found.');
            return;
        }

        $sport = $participation->sport;
        $this->command->info("Seeding athletes for {$sport->name} — Quota: M{$sport->quota_male} / F{$sport->quota_female}");

        // Clear existing athletes
        $participation->athletes()->delete();

        // Male athletes (6)
        $males = [
            ['name' => 'Ahmad Danial bin Mohd Rizal',   'matric_no' => 'B032310001', 'ic_number' => '020315-01-1234', 'phone' => '011-12345678', 'email' => 'danial@student.utem.edu.my'],
            ['name' => 'Muhammad Irfan bin Azman',       'matric_no' => 'B032310002', 'ic_number' => '020428-04-5678', 'phone' => '012-23456789', 'email' => 'irfan@student.utem.edu.my'],
            ['name' => 'Mohamad Aiman bin Harun',        'matric_no' => 'B032310003', 'ic_number' => '030112-06-9012', 'phone' => '013-34567890', 'email' => 'aiman@student.utem.edu.my'],
            ['name' => 'Mohd Hafiz bin Abdullah',        'matric_no' => 'B032310004', 'ic_number' => '020720-01-3456', 'phone' => '014-45678901', 'email' => 'hafiz@student.utem.edu.my'],
            ['name' => 'Ahmad Syafiq bin Ismail',        'matric_no' => 'B032310005', 'ic_number' => '030509-08-7890', 'phone' => '015-56789012', 'email' => 'syafiq@student.utem.edu.my'],
            ['name' => 'Muhammad Farhan bin Yusof',      'matric_no' => 'B032310006', 'ic_number' => '020830-04-2345', 'phone' => '016-67890123', 'email' => 'farhan@student.utem.edu.my'],
        ];

        // Female athletes (6)
        $females = [
            ['name' => 'Nur Aisyah binti Kamaruddin',   'matric_no' => 'B032310007', 'ic_number' => '020215-01-4567', 'phone' => '011-78901234', 'email' => 'aisyah@student.utem.edu.my'],
            ['name' => 'Siti Nurhaliza binti Ahmad',     'matric_no' => 'B032310008', 'ic_number' => '030622-06-8901', 'phone' => '012-89012345', 'email' => 'nurhaliza@student.utem.edu.my'],
            ['name' => 'Nurul Izzah binti Mohd Noor',    'matric_no' => 'B032310009', 'ic_number' => '020918-04-2345', 'phone' => '013-90123456', 'email' => 'izzah@student.utem.edu.my'],
            ['name' => 'Farah Nadia binti Hassan',       'matric_no' => 'B032310010', 'ic_number' => '031103-08-6789', 'phone' => '014-01234567', 'email' => 'farah@student.utem.edu.my'],
            ['name' => 'Ain Syafiqah binti Razali',      'matric_no' => 'B032310011', 'ic_number' => '020407-01-0123', 'phone' => '015-12345678', 'email' => 'ain@student.utem.edu.my'],
            ['name' => 'Nur Fatimah binti Zainal',       'matric_no' => 'B032310012', 'ic_number' => '030126-04-4567', 'phone' => '016-23456789', 'email' => 'fatimah@student.utem.edu.my'],
        ];

        foreach ($males as $data) {
            Athlete::create([
                'participation_id' => $participation->id,
                'name' => $data['name'],
                'matric_no' => $data['matric_no'],
                'gender' => 'male',
                'phone' => $data['phone'],
                'email' => $data['email'],
                'ic_number' => $data['ic_number'],
                'status' => 'active',
            ]);
        }

        foreach ($females as $data) {
            Athlete::create([
                'participation_id' => $participation->id,
                'name' => $data['name'],
                'matric_no' => $data['matric_no'],
                'gender' => 'female',
                'phone' => $data['phone'],
                'email' => $data['email'],
                'ic_number' => $data['ic_number'],
                'status' => 'active',
            ]);
        }

        $total = $participation->athletes()->count();
        $this->command->info("Seeded {$total} athletes (6 male + 6 female) for FTMK Badminton.");
    }
}
