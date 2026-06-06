<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

// FTMK = faculty_id 5
$participations = DB::table('participations')
    ->join('sports', 'participations.sport_id', '=', 'sports.id')
    ->where('participations.faculty_id', 5)
    ->select('participations.id', 'sports.name', 'participations.status', 'participations.sport_id')
    ->orderBy('sports.name')
    ->get();

echo "FTMK Participations (" . $participations->count() . " total):\n";
foreach ($participations as $p) {
    echo "  [{$p->status}] {$p->name} (sport_id: {$p->sport_id})\n";
}

echo "\nBy status:\n";
echo "  draft: " . $participations->where('status', 'draft')->count() . "\n";
echo "  submitted: " . $participations->where('status', 'submitted')->count() . "\n";
echo "  approved: " . $participations->where('status', 'approved')->count() . "\n";
echo "  rejected: " . $participations->where('status', 'rejected')->count() . "\n";
