<?php

require __DIR__ . '/../../vendor/autoload.php';
$app = require_once __DIR__ . '/../../bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

$roleId = DB::table('roles')->where('name', 'faculty-manager')->value('id');
$perms = DB::table('role_permission')
    ->join('permissions', 'permissions.id', '=', 'role_permission.permission_id')
    ->where('role_id', $roleId)
    ->pluck('permissions.name')
    ->toArray();

echo "Faculty Manager permissions:\n";
foreach ($perms as $p) {
    echo "  - {$p}\n";
}
