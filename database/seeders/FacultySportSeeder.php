<?php

namespace Database\Seeders;

use App\Models\Faculty;
use App\Models\Sport;
use Illuminate\Database\Seeder;

class FacultySportSeeder extends Seeder
{
    public function run(): void
    {
        // ─── Faculties (7 competing faculties) ────────────────
        $faculties = [
            ['name' => 'Faculty of Electronic and Computer Engineering Technology', 'code' => 'FTKEK', 'short_name' => 'FTKEK', 'color' => '#10B981', 'email' => 'ftkek@utem.edu.my', 'phone' => '06-270 1000'],
            ['name' => 'Faculty of Electrical Engineering Technology', 'code' => 'FTKE', 'short_name' => 'FTKE', 'color' => '#F59E0B', 'email' => 'ftke@utem.edu.my', 'phone' => '06-270 1001'],
            ['name' => 'Faculty of Mechanical Engineering Technology', 'code' => 'FTKM', 'short_name' => 'FTKM', 'color' => '#EF4444', 'email' => 'ftkm@utem.edu.my', 'phone' => '06-270 1002'],
            ['name' => 'Faculty of Industrial and Manufacturing Engineering Technology', 'code' => 'FTKIP', 'short_name' => 'FTKIP', 'color' => '#8B5CF6', 'email' => 'ftkip@utem.edu.my', 'phone' => '06-270 1003'],
            ['name' => 'Faculty of Information and Communication Technology', 'code' => 'FTMK', 'short_name' => 'FTMK', 'color' => '#3B82F6', 'email' => 'ftmk@utem.edu.my', 'phone' => '06-270 1004'],
            ['name' => 'Faculty of Technology Management and Technopreneurship', 'code' => 'FPTT', 'short_name' => 'FPTT', 'color' => '#EC4899', 'email' => 'fptt@utem.edu.my', 'phone' => '06-270 1005'],
            ['name' => 'Faculty of Artificial Intelligence and Cyber Security', 'code' => 'FAIX', 'short_name' => 'FAIX', 'color' => '#06B6D4', 'email' => 'faix@utem.edu.my', 'phone' => '06-270 1006'],
        ];

        foreach ($faculties as $faculty) {
            Faculty::create(array_merge($faculty, ['status' => 'active']));
        }

        // ─── Sports (SAF 19th Phase 1) ────────────────────────
        // category: male/female/mixed | max_players = total quota | quota_male/quota_female | managers
        $sports = [
            ['name' => 'Mixed Badminton',                     'icon' => 'fi fi-rr-badminton',     'category' => 'mixed',  'max_players' => 12, 'quota_male' => 6,  'quota_female' => 6,  'managers' => 1, 'phase' => 1, 'description' => 'Mixed badminton for men & women'],
            ['name' => 'Basketball (M&W)',                    'icon' => 'fi fi-rr-basketball',    'category' => 'mixed',  'max_players' => 24, 'quota_male' => 12, 'quota_female' => 12, 'managers' => 2, 'phase' => 1, 'description' => 'Basketball for men & women'],
            ['name' => 'Volleyball (M&W)',                    'icon' => 'fi fi-rr-volleyball',    'category' => 'mixed',  'max_players' => 24, 'quota_male' => 12, 'quota_female' => 12, 'managers' => 2, 'phase' => 1, 'description' => 'Volleyball for men & women'],
            ['name' => 'Football',                            'icon' => 'fi fi-rr-football',      'category' => 'male',   'max_players' => 25, 'quota_male' => 25, 'quota_female' => 0,  'managers' => 2, 'phase' => 1, 'description' => 'Football for men'],
            ['name' => 'Mixed Tennis',                        'icon' => 'fi fi-rr-tennis',        'category' => 'mixed',  'max_players' => 8,  'quota_male' => 6,  'quota_female' => 2,  'managers' => 1, 'phase' => 1, 'description' => 'Mixed tennis for men & women'],
            ['name' => '9-a-Side Hockey (M&W)',               'icon' => 'fi fi-rr-hockey-sticks', 'category' => 'mixed',  'max_players' => 30, 'quota_male' => 15, 'quota_female' => 15, 'managers' => 2, 'phase' => 1, 'description' => '9-a-side hockey for men & women'],
            ['name' => 'Softball (M)',                        'icon' => 'fi fi-rr-baseball',      'category' => 'male',   'max_players' => 17, 'quota_male' => 17, 'quota_female' => 0,  'managers' => 1, 'phase' => 1, 'description' => 'Softball for men'],
            ['name' => 'Mixed Chess',                         'icon' => 'fi fi-rr-chess-piece',   'category' => 'mixed',  'max_players' => 12, 'quota_male' => 6,  'quota_female' => 6,  'managers' => 1, 'phase' => 1, 'description' => 'Mixed chess for men & women'],
            ['name' => 'Handball (M&W)',                      'icon' => 'fi fi-rr-volleyball',    'category' => 'mixed',  'max_players' => 24, 'quota_male' => 12, 'quota_female' => 12, 'managers' => 2, 'phase' => 1, 'description' => 'Handball for men & women'],
            ['name' => 'Cycling (M&W)',                       'icon' => 'fi fi-rr-cycling',       'category' => 'mixed',  'max_players' => 10, 'quota_male' => 5,  'quota_female' => 5,  'managers' => 2, 'phase' => 1, 'description' => 'Cycling for men & women'],
            ['name' => 'E-Sport Open - Mobile Legend',        'icon' => 'fi fi-rr-gamepad',      'category' => 'mixed',  'max_players' => 6,  'quota_male' => 0,  'quota_female' => 0,  'managers' => 1, 'phase' => 1, 'description' => 'Open mixed 6 players men & women'],
            ['name' => 'E-Sport Open - Valorant',             'icon' => 'fi fi-rr-gamepad',      'category' => 'mixed',  'max_players' => 6,  'quota_male' => 0,  'quota_female' => 0,  'managers' => 1, 'phase' => 1, 'description' => 'Open mixed 6 players men & women'],
            ['name' => 'Netball (W)',                         'icon' => 'fi fi-rr-basketball',    'category' => 'female', 'max_players' => 12, 'quota_male' => 0,  'quota_female' => 12, 'managers' => 1, 'phase' => 1, 'description' => 'Netball for women'],
            ['name' => 'Mixed Archery',                       'icon' => 'fi fi-rr-target',        'category' => 'mixed',  'max_players' => 8,  'quota_male' => 4,  'quota_female' => 4,  'managers' => 1, 'phase' => 1, 'description' => 'Mixed archery for men & women'],
        ];

        foreach ($sports as $sport) {
            Sport::create(array_merge($sport, ['status' => 'active']));
        }

        // ─── Sports (SAF 19th Phase 2) ────────────────────────
        $phase2Sports = [
            ['name' => 'Mixed Aerobics',                  'icon' => 'fi fi-rr-running',       'category' => 'mixed',  'max_players' => 10, 'quota_male' => 5,  'quota_female' => 5,  'managers' => 1, 'phase' => 2, 'description' => 'Mixed aerobics for men & women'],
            ['name' => 'Futsal (M&W)',                    'icon' => 'fi fi-rr-football',      'category' => 'mixed',  'max_players' => 24, 'quota_male' => 12, 'quota_female' => 12, 'managers' => 2, 'phase' => 2, 'description' => 'Futsal for men & women'],
            ['name' => 'Mixed Petanque',                  'icon' => 'fi fi-rr-circle',        'category' => 'mixed',  'max_players' => 8,  'quota_male' => 4,  'quota_female' => 4,  'managers' => 1, 'phase' => 2, 'description' => 'Mixed petanque for men & women'],
            ['name' => 'Mixed Tenpin Bowling',            'icon' => 'fi fi-rr-bowling',       'category' => 'mixed',  'max_players' => 10, 'quota_male' => 5,  'quota_female' => 5,  'managers' => 1, 'phase' => 2, 'description' => 'Mixed tenpin bowling for men & women'],
            ['name' => 'Mixed Table Tennis',              'icon' => 'fi fi-rr-table-tennis',  'category' => 'mixed',  'max_players' => 12, 'quota_male' => 6,  'quota_female' => 6,  'managers' => 1, 'phase' => 2, 'description' => 'Mixed table tennis for men & women'],
            ['name' => 'Rugby 10s (M)',                   'icon' => 'fi fi-rr-rugby',         'category' => 'male',   'max_players' => 16, 'quota_male' => 16, 'quota_female' => 0,  'managers' => 1, 'phase' => 2, 'description' => 'Rugby 10-a-side for men'],
            ['name' => 'Team Sepak Takraw',               'icon' => 'fi fi-rr-volleyball',    'category' => 'male',   'max_players' => 12, 'quota_male' => 12, 'quota_female' => 0,  'managers' => 1, 'phase' => 2, 'description' => 'Team sepak takraw for men'],
            ['name' => 'Indoor Rowing (M&W)',             'icon' => 'fi fi-rr-rowing',        'category' => 'mixed',  'max_players' => 12, 'quota_male' => 6,  'quota_female' => 6,  'managers' => 2, 'phase' => 2, 'description' => 'Indoor rowing for men & women'],
            ['name' => 'Lawn Bowls (Mixed Fours)',        'icon' => 'fi fi-rr-bowling-ball',  'category' => 'mixed',  'max_players' => 5,  'quota_male' => 3,  'quota_female' => 2,  'managers' => 1, 'phase' => 2, 'description' => 'Mixed fours lawn bowls for men & women'],
        ];

        foreach ($phase2Sports as $sport) {
            Sport::create(array_merge($sport, ['status' => 'active']));
        }
    }
}
