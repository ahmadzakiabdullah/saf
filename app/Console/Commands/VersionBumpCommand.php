<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\VersionHistory;

class VersionBumpCommand extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'version:bump
                            {type=patch : The version segment to bump (major, minor, patch)}
                            {--channel= : Set the release channel (stable, beta, alpha, dev)}
                            {--notes= : Release notes for this version}
                            {--dry-run : Show what would change without writing}';

    /**
     * The console command description.
     */
    protected $description = 'Bump the application version (SemVer)';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $type = $this->argument('type');

        if (!in_array($type, ['major', 'minor', 'patch'])) {
            $this->error("Invalid version type: {$type}. Use major, minor, or patch.");
            return self::FAILURE;
        }

        $configPath = config_path('version.php');
        $current = config('version');

        $major = (int) $current['major'];
        $minor = (int) $current['minor'];
        $patch = (int) $current['patch'];
        $channel = $this->option('channel') ?: $current['channel'];

        $oldVersion = "{$major}.{$minor}.{$patch}";

        switch ($type) {
            case 'major':
                $major++;
                $minor = 0;
                $patch = 0;
                break;
            case 'minor':
                $minor++;
                $patch = 0;
                break;
            case 'patch':
                $patch++;
                break;
        }

        $newVersion = "{$major}.{$minor}.{$patch}";

        if ($this->option('dry-run')) {
            $this->info("Dry run: {$oldVersion} → {$newVersion} ({$channel})");
            return self::SUCCESS;
        }

        // Write the config file
        $content = <<<PHP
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
    'major' => {$major},
    'minor' => {$minor},
    'patch' => {$patch},

    // Release channel: stable, beta, alpha, dev
    'channel' => '{$channel}',

    // Auto-populated at build/deploy time (optional)
    'build' => env('APP_BUILD', ''),
];
PHP;

        file_put_contents($configPath, $content);

        // Clear config cache
        $this->call('config:clear');

        $this->info("Version bumped: {$oldVersion} → {$newVersion} ({$channel})");

        // Log version history
        $notes = $this->option('notes');
        if (!$notes) {
            $notes = $this->ask('Release notes (optional, press Enter to skip)');
        }

        VersionHistory::create([
            'version' => $newVersion,
            'previous_version' => $oldVersion,
            'type' => $type,
            'channel' => $channel,
            'notes' => $notes,
            'author' => get_current_user() ?: 'System',
            'released_at' => now(),
        ]);

        $this->info('Version history recorded.');

        // Try to create a git tag if git is available
        if ($this->confirm('Create git tag v' . $newVersion . '?', false)) {
            exec("git tag -a v{$newVersion} -m \"Release v{$newVersion}\"", $output, $exitCode);
            if ($exitCode === 0) {
                $this->info("Git tag v{$newVersion} created.");
            } else {
                $this->warn('Could not create git tag.');
            }
        }

        return self::SUCCESS;
    }
}
