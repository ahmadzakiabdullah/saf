<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Application;
use App\Models\VersionHistory;
use Inertia\Inertia;

class VersionController extends Controller
{
    public function index()
    {
        $version = config('version');
        $semver = "{$version['major']}.{$version['minor']}.{$version['patch']}";

        // Git info (may not be available in Docker/production)
        $gitCommit = $this->execSafe('git rev-parse --short HEAD');
        $gitBranch = $this->execSafe('git rev-parse --abbrev-ref HEAD');
        $gitTag = $this->execSafe('git describe --tags --abbrev=0 2>/dev/null');
        $gitDate = $this->execSafe('git log -1 --format=%ci');
        $gitCommitCount = $this->execSafe('git rev-list --count HEAD');

        // Recent git tags (last 10)
        $tags = [];
        $tagsRaw = $this->execSafe('git tag --sort=-creatordate --format="%(refname:short)|%(creatordate:short)|%(subject)" 2>/dev/null', true);
        if ($tagsRaw) {
            $lines = is_array($tagsRaw) ? $tagsRaw : explode("\n", $tagsRaw);
            foreach (array_slice(array_filter($lines), 0, 10) as $line) {
                $parts = explode('|', $line, 3);
                $tags[] = [
                    'name' => $parts[0] ?? '',
                    'date' => $parts[1] ?? '',
                    'message' => $parts[2] ?? '',
                ];
            }
        }

        // Changelog (last 15 commits)
        $changelog = [];
        $logRaw = $this->execSafe('git log --oneline -15 --format="%h|%s|%an|%ci" 2>/dev/null', true);
        if ($logRaw) {
            $lines = is_array($logRaw) ? $logRaw : explode("\n", $logRaw);
            foreach (array_filter($lines) as $line) {
                $parts = explode('|', $line, 4);
                $changelog[] = [
                    'hash' => $parts[0] ?? '',
                    'message' => $parts[1] ?? '',
                    'author' => $parts[2] ?? '',
                    'date' => $parts[3] ?? '',
                ];
            }
        }

        // Inertia version (safe check)
        $inertiaVersion = 'N/A';
        try {
            $inertiaVersion = \Composer\InstalledVersions::getPrettyVersion('inertiajs/inertia-laravel') ?? 'N/A';
        } catch (\Throwable) {}

        return Inertia::render('Settings/Version', [
            'version' => [
                'semver' => $semver,
                'major' => $version['major'],
                'minor' => $version['minor'],
                'patch' => $version['patch'],
                'channel' => $version['channel'],
                'build' => $version['build'] ?: $gitCommit,
            ],
            'system' => [
                'laravel' => Application::VERSION,
                'php' => PHP_VERSION,
                'inertia' => $inertiaVersion,
                'node' => $this->execSafe('node --version'),
                'npm' => $this->execSafe('npm --version'),
                'os' => php_uname('s') . ' ' . php_uname('r'),
                'server' => $_SERVER['SERVER_SOFTWARE'] ?? 'N/A',
            ],
            'git' => [
                'commit' => $gitCommit,
                'branch' => $gitBranch,
                'tag' => $gitTag,
                'date' => $gitDate,
                'commitCount' => $gitCommitCount,
            ],
            'tags' => $tags,
            'changelog' => $changelog,
            'history' => VersionHistory::latestFirst()->get()->map(fn ($h) => [
                'id' => $h->id,
                'version' => $h->version,
                'previous_version' => $h->previous_version,
                'type' => $h->type,
                'channel' => $h->channel,
                'notes' => $h->notes,
                'author' => $h->author,
                'released_at' => $h->released_at->format('d M Y, H:i'),
                'released_at_human' => $h->released_at->diffForHumans(),
            ]),
        ]);
    }

    /**
     * Safely execute a shell command.
     */
    private function execSafe(string $command, bool $array = false): string|array|null
    {
        try {
            if ($array) {
                exec($command, $output, $exitCode);
                return $exitCode === 0 ? $output : null;
            }
            exec($command, $output, $exitCode);
            return $exitCode === 0 ? trim(implode("\n", $output)) : null;
        } catch (\Throwable) {
            return null;
        }
    }
}
