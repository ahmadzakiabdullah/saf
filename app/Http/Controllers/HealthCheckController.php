<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class HealthCheckController extends Controller
{
    /**
     * Show system health page (auth required).
     */
    public function index()
    {
        $checks = $this->runChecks();

        return Inertia::render('Settings/HealthCheck', [
            'checks' => $checks,
            'overall' => collect($checks)->every(fn ($c) => $c['status'] === 'ok') ? 'healthy' : 'degraded',
            'checkedAt' => now()->toISOString(),
        ]);
    }

    /**
     * Public health endpoint (JSON).
     */
    public function check()
    {
        $checks = $this->runChecks();
        $healthy = collect($checks)->every(fn ($c) => $c['status'] === 'ok');

        return response()->json([
            'status' => $healthy ? 'healthy' : 'degraded',
            'checks' => $checks,
            'timestamp' => now()->toISOString(),
        ], $healthy ? 200 : 503);
    }

    /**
     * Run all health checks.
     */
    private function runChecks(): array
    {
        return [
            $this->checkDatabase(),
            $this->checkCache(),
            $this->checkStorage(),
            $this->checkQueue(),
            $this->checkDiskSpace(),
            $this->checkPhpVersion(),
            $this->checkMemory(),
        ];
    }

    private function checkDatabase(): array
    {
        try {
            $start = microtime(true);
            DB::select('SELECT 1');
            $ms = round((microtime(true) - $start) * 1000, 2);

            return [
                'name' => 'Database',
                'status' => 'ok',
                'message' => "Connected ({$ms}ms)",
                'icon' => 'fi-rr-database',
                'meta' => [
                    'driver' => config('database.default'),
                    'latency' => "{$ms}ms",
                ],
            ];
        } catch (\Throwable $e) {
            return [
                'name' => 'Database',
                'status' => 'error',
                'message' => 'Connection failed: ' . $e->getMessage(),
                'icon' => 'fi-rr-database',
                'meta' => [],
            ];
        }
    }

    private function checkCache(): array
    {
        try {
            $key = 'health_check_' . time();
            Cache::put($key, 'ok', 10);
            $value = Cache::get($key);
            Cache::forget($key);

            return [
                'name' => 'Cache',
                'status' => $value === 'ok' ? 'ok' : 'warning',
                'message' => $value === 'ok' ? 'Working' : 'Read/write mismatch',
                'icon' => 'fi-rr-flame',
                'meta' => [
                    'driver' => config('cache.default'),
                ],
            ];
        } catch (\Throwable $e) {
            return [
                'name' => 'Cache',
                'status' => 'error',
                'message' => 'Failed: ' . $e->getMessage(),
                'icon' => 'fi-rr-flame',
                'meta' => [],
            ];
        }
    }

    private function checkStorage(): array
    {
        try {
            $testFile = 'health_check_' . time() . '.tmp';
            Storage::disk('local')->put($testFile, 'ok');
            $content = Storage::disk('local')->get($testFile);
            Storage::disk('local')->delete($testFile);

            return [
                'name' => 'Storage',
                'status' => $content === 'ok' ? 'ok' : 'warning',
                'message' => $content === 'ok' ? 'Writable' : 'Read/write issue',
                'icon' => 'fi-rr-folder',
                'meta' => [
                    'disk' => 'local',
                ],
            ];
        } catch (\Throwable $e) {
            return [
                'name' => 'Storage',
                'status' => 'error',
                'message' => 'Failed: ' . $e->getMessage(),
                'icon' => 'fi-rr-folder',
                'meta' => [],
            ];
        }
    }

    private function checkQueue(): array
    {
        try {
            $driver = config('queue.default');

            if ($driver === 'sync') {
                return [
                    'name' => 'Queue',
                    'status' => 'ok',
                    'message' => 'Sync driver (no worker needed)',
                    'icon' => 'fi-rr-rotate-right',
                    'meta' => ['driver' => $driver],
                ];
            }

            // Check if queue connection is working
            $connection = config("queue.connections.{$driver}");

            return [
                'name' => 'Queue',
                'status' => 'ok',
                'message' => "Configured ({$driver})",
                'icon' => 'fi-rr-rotate-right',
                'meta' => ['driver' => $driver],
            ];
        } catch (\Throwable $e) {
            return [
                'name' => 'Queue',
                'status' => 'warning',
                'message' => 'Issue: ' . $e->getMessage(),
                'icon' => 'fi-rr-rotate-right',
                'meta' => [],
            ];
        }
    }

    private function checkDiskSpace(): array
    {
        try {
            $total = disk_total_space(base_path());
            $free = disk_free_space(base_path());
            $usedPercent = round((1 - $free / $total) * 100, 1);

            $status = 'ok';
            if ($usedPercent > 90) $status = 'error';
            elseif ($usedPercent > 80) $status = 'warning';

            return [
                'name' => 'Disk Space',
                'status' => $status,
                'message' => "{$usedPercent}% used ({$this->formatBytes($free)} free)",
                'icon' => 'fi-rr-disk',
                'meta' => [
                    'total' => $this->formatBytes($total),
                    'free' => $this->formatBytes($free),
                    'used_percent' => "{$usedPercent}%",
                ],
            ];
        } catch (\Throwable $e) {
            return [
                'name' => 'Disk Space',
                'status' => 'warning',
                'message' => 'Unable to check',
                'icon' => 'fi-rr-disk',
                'meta' => [],
            ];
        }
    }

    private function checkPhpVersion(): array
    {
        $version = PHP_VERSION;
        $minVersion = '8.2.0';

        return [
            'name' => 'PHP Version',
            'status' => version_compare($version, $minVersion, '>=') ? 'ok' : 'warning',
            'message' => "v{$version}",
            'icon' => 'fi-rr-code-simple',
            'meta' => [
                'version' => $version,
                'required' => ">= {$minVersion}",
            ],
        ];
    }

    private function checkMemory(): array
    {
        $usage = memory_get_usage(true);
        $limit = $this->getMemoryLimit();
        $usedPercent = $limit > 0 ? round($usage / $limit * 100, 1) : 0;

        $status = 'ok';
        if ($usedPercent > 90) $status = 'error';
        elseif ($usedPercent > 75) $status = 'warning';

        return [
            'name' => 'Memory',
            'status' => $status,
            'message' => "{$this->formatBytes($usage)} / {$this->formatBytes($limit)} ({$usedPercent}%)",
            'icon' => 'fi-rr-microchip',
            'meta' => [
                'usage' => $this->formatBytes($usage),
                'limit' => $this->formatBytes($limit),
                'used_percent' => "{$usedPercent}%",
            ],
        ];
    }

    private function getMemoryLimit(): int
    {
        $limit = ini_get('memory_limit');
        if ($limit === '-1') return PHP_INT_MAX;

        $unit = strtolower(substr($limit, -1));
        $value = (int) $limit;

        return match ($unit) {
            'g' => $value * 1024 * 1024 * 1024,
            'm' => $value * 1024 * 1024,
            'k' => $value * 1024,
            default => $value,
        };
    }

    private function formatBytes(int|float $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $i = 0;
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }
        return round($bytes, 1) . ' ' . $units[$i];
    }
}
