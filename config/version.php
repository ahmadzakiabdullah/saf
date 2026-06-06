<?php

/*
|--------------------------------------------------------------------------
| Application Version
|--------------------------------------------------------------------------
|
| Auto-versioning using Semantic Versioning (SemVer).
| Format: MAJOR.MINOR.PATCH
|
| - MAJOR: Breaking changes / major releases
| - MINOR: New features (backward-compatible)
| - PATCH: Bug fixes / hotfixes
|
| Bump via artisan: php artisan version:bump major|minor|patch
|
*/

return [
    'major' => 1,
    'minor' => 12,
    'patch' => 1,

    // Release channel: stable, beta, alpha, dev
    'channel' => 'stable',

    // Auto-populated at build/deploy time (optional)
    'build' => env('APP_BUILD', ''),
];