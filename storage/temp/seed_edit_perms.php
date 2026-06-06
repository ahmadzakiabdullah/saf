<?php

require __DIR__ . '/../../vendor/autoload.php';
$app = require_once __DIR__ . '/../../bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

// Check existing permissions
$existing = DB::table('permissions')
    ->where('name', 'like', '%athletes%')
    ->orWhere('name', 'like', '%officials%')
    ->pluck('name')
    ->toArray();
echo 'Existing: ' . implode(', ', $existing) . "\n";

// Add new edit permissions if missing
$toAdd = [];
if (!in_array('athletes.edit', $existing)) {
    $toAdd[] = ['name' => 'athletes.edit', 'display_name' => 'Edit Athletes', 'group' => 'athletes', 'created_at' => now(), 'updated_at' => now()];
}
if (!in_array('officials.edit', $existing)) {
    $toAdd[] = ['name' => 'officials.edit', 'display_name' => 'Edit Officials', 'group' => 'officials', 'created_at' => now(), 'updated_at' => now()];
}
if (count($toAdd)) {
    DB::table('permissions')->insert($toAdd);
    echo 'Added: ' . count($toAdd) . " permissions\n";
}

// Get faculty-manager role id
$roleId = DB::table('roles')->where('name', 'faculty-manager')->value('id');
echo 'Manager role ID: ' . $roleId . "\n";

// Assign new permissions to faculty-manager
$newPermIds = DB::table('permissions')->whereIn('name', ['athletes.edit', 'officials.edit'])->pluck('id')->toArray();
foreach ($newPermIds as $pid) {
    $exists = DB::table('role_permission')->where('role_id', $roleId)->where('permission_id', $pid)->exists();
    if (!$exists) {
        DB::table('role_permission')->insert(['role_id' => $roleId, 'permission_id' => $pid]);
        echo "Assigned permission {$pid}\n";
    }
}
echo "Done\n";
