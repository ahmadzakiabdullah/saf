<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$edition = DB::table('editions')->where('status', 'active')->first();
echo "Edition: {$edition->name} (year: {$edition->year})\n";
echo "Logo: " . ($edition->logo ?? 'null') . "\n\n";

$faculties = DB::table('faculties')->select('id', 'short_name', 'logo')->get();
foreach ($faculties as $f) {
    echo "{$f->id}. {$f->short_name} => logo: " . ($f->logo ?? 'null') . "\n";
}

echo "\nSport count: " . DB::table('sports')->count() . "\n";
$sport = DB::table('sports')->where('id', 1)->first();
echo "Sport #1: {$sport->name} (cat: {$sport->category})\n";

// Check total sports to know numbering
$sports = DB::table('sports')->orderBy('id')->get();
echo "\nSports list:\n";
foreach ($sports as $s) {
    echo "  {$s->id}. {$s->name} ({$s->category})\n";
}
