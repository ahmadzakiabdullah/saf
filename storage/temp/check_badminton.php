<?php

require __DIR__ . '/../../vendor/autoload.php';
$app = require_once __DIR__ . '/../../bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$sport = App\Models\Sport::where('name', 'like', '%badminton%')->first();
if (!$sport) {
    // Try Badminton with capital
    $sport = App\Models\Sport::where('name', 'like', '%Badminton%')->first();
}
if (!$sport) {
    echo "No badminton sport found\n";
    $sports = App\Models\Sport::all(['id', 'name', 'category'])->toArray();
    print_r($sports);
    exit;
}

echo "Sport ID: {$sport->id}\n";
echo "Name: {$sport->name}\n";
echo "Category: {$sport->category}\n";
echo "Quota Male: {$sport->quota_male}\n";
echo "Quota Female: {$sport->quota_female}\n";
echo "Managers: {$sport->managers}\n";
echo "Max Players: {$sport->max_players}\n";

$ftmk = App\Models\Faculty::where('short_name', 'FTMK')->first();
echo "FTMK ID: {$ftmk->id}\n";

$p = App\Models\Participation::where('faculty_id', $ftmk->id)->where('sport_id', $sport->id)->first();
if ($p) {
    echo "Participation ID: {$p->id}\n";
    echo "Status: {$p->status}\n";
    echo "Athletes: {$p->athletes()->count()}\n";
    echo "Officials: {$p->officials()->count()}\n";
} else {
    echo "No participation found\n";
    echo "All FTMK participations:\n";
    $all = App\Models\Participation::where('faculty_id', $ftmk->id)->with('sport:id,name')->get(['id', 'sport_id', 'status']);
    print_r($all->toArray());
}
