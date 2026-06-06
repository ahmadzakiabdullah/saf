<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$rows = DB::table('participations')->select('id', 'slug', 'sport_id')->get();
foreach ($rows as $r) {
    echo "$r->id => $r->slug\n";
}
