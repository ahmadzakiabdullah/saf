<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use ZipArchive;
use RecursiveIteratorIterator;
use RecursiveDirectoryIterator;

class BackupController extends Controller
{
    /**
     * Directories to exclude from full backup.
     */
    private const EXCLUDE_DIRS = [
        'vendor',
        'node_modules',
        '.git',
        'storage/framework/cache',
        'storage/framework/sessions',
        'storage/framework/views',
        'storage/logs',
        'storage/app/backups',
        'public/build',
    ];

    /**
     * Show backup management page.
     */
    public function index()
    {
        $backups = $this->getBackups();

        return Inertia::render('Settings/Backups', [
            'backups' => $backups,
        ]);
    }

    /**
     * Create a database-only backup (.sql).
     */
    public function create(Request $request)
    {
        try {
            $filename = 'backup_' . date('Y-m-d_His') . '.sql';
            $path = storage_path("app/backups/{$filename}");

            $this->ensureBackupDir();
            $this->dumpDatabase($path);

            return back()->with('success', "Database backup created: {$filename} (" . $this->formatBytes(filesize($path)) . ")");
        } catch (\Throwable $e) {
            return back()->with('error', 'Backup failed: ' . $e->getMessage());
        }
    }

    /**
     * Create a full system backup (files + database) as a single ZIP.
     */
    public function createFull(Request $request)
    {
        try {
            set_time_limit(600);

            $timestamp = date('Y-m-d_His');
            $zipFilename = "fullbackup_{$timestamp}.zip";
            $zipPath = storage_path("app/backups/{$zipFilename}");
            $sqlFilename = "database_{$timestamp}.sql";
            $sqlPath = storage_path("app/backups/{$sqlFilename}");

            $this->ensureBackupDir();

            // 1. Dump database
            $this->dumpDatabase($sqlPath);

            // 2. Create ZIP archive
            $zip = new ZipArchive();
            if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
                throw new \RuntimeException('Cannot create ZIP archive.');
            }

            // 3. Add database dump to ZIP
            $zip->addFile($sqlPath, 'database.sql');

            // 4. Add project files to ZIP
            $basePath = base_path();
            $iterator = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($basePath, RecursiveDirectoryIterator::SKIP_DOTS),
                RecursiveIteratorIterator::SELF_FIRST
            );

            foreach ($iterator as $file) {
                $filePath = $file->getRealPath();
                $relativePath = substr($filePath, strlen($basePath) + 1);
                $relativePath = str_replace('\\', '/', $relativePath);

                // Skip excluded directories
                if ($this->isExcluded($relativePath)) {
                    continue;
                }

                if ($file->isDir()) {
                    $zip->addEmptyDir($relativePath);
                } else {
                    $zip->addFile($filePath, $relativePath);
                }
            }

            // 5. Add restore instructions
            $zip->addFromString('RESTORE_INSTRUCTIONS.md', $this->getRestoreInstructions());

            $zip->close();

            // 6. Cleanup temporary SQL dump
            if (file_exists($sqlPath)) {
                unlink($sqlPath);
            }

            $size = $this->formatBytes(filesize($zipPath));

            return back()->with('success', "Full system backup created: {$zipFilename} ({$size})");
        } catch (\Throwable $e) {
            // Cleanup on failure
            if (isset($sqlPath) && file_exists($sqlPath)) {
                unlink($sqlPath);
            }
            if (isset($zipPath) && file_exists($zipPath)) {
                unlink($zipPath);
            }

            return back()->with('error', 'Full backup failed: ' . $e->getMessage());
        }
    }

    /**
     * Download a backup file.
     */
    public function download(Request $request, string $filename)
    {
        if (!preg_match('/^[\w\-]+\.(sql|zip)$/', $filename)) {
            abort(400, 'Invalid filename.');
        }

        $path = storage_path("app/backups/{$filename}");

        if (!file_exists($path)) {
            return back()->with('error', 'Backup file not found.');
        }

        return response()->download($path);
    }

    /**
     * Delete a backup file.
     */
    public function destroy(Request $request, string $filename)
    {
        if (!preg_match('/^[\w\-]+\.(sql|zip)$/', $filename)) {
            abort(400, 'Invalid filename.');
        }

        $path = storage_path("app/backups/{$filename}");

        if (file_exists($path)) {
            unlink($path);
            return back()->with('success', "Backup '{$filename}' has been deleted.");
        }

        return back()->with('error', 'Backup file not found.');
    }

    // ─── Helpers ─────────────────────────────────────────

    private function ensureBackupDir(): void
    {
        $dir = storage_path('app/backups');
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }

    private function dumpDatabase(string $path): void
    {
        $dbHost = config('database.connections.mysql.host');
        $dbPort = config('database.connections.mysql.port', '3306');
        $dbName = config('database.connections.mysql.database');
        $dbUser = config('database.connections.mysql.username');
        $dbPass = config('database.connections.mysql.password');

        $command = sprintf(
            'mysqldump --skip-ssl --no-tablespaces -h %s -P %s -u %s -p%s %s > %s 2>&1',
            escapeshellarg($dbHost),
            escapeshellarg($dbPort),
            escapeshellarg($dbUser),
            escapeshellarg($dbPass),
            escapeshellarg($dbName),
            escapeshellarg($path)
        );

        exec($command, $output, $exitCode);

        if ($exitCode !== 0 || !file_exists($path) || filesize($path) === 0) {
            if (file_exists($path)) {
                unlink($path);
            }
            throw new \RuntimeException('Database dump failed: ' . implode("\n", $output));
        }
    }

    private function isExcluded(string $relativePath): bool
    {
        foreach (self::EXCLUDE_DIRS as $excluded) {
            if (str_starts_with($relativePath, $excluded . '/') || $relativePath === $excluded) {
                return true;
            }
        }
        return false;
    }

    private function getBackups(): array
    {
        $dir = storage_path('app/backups');

        if (!is_dir($dir)) {
            return [];
        }

        $sqlFiles = glob("{$dir}/*.sql") ?: [];
        $zipFiles = glob("{$dir}/*.zip") ?: [];
        $files = array_merge($sqlFiles, $zipFiles);

        return collect($files)
            ->map(fn ($file) => [
                'filename' => basename($file),
                'type' => str_ends_with($file, '.zip') ? 'full' : 'database',
                'size' => $this->formatBytes(filesize($file)),
                'size_bytes' => filesize($file),
                'created_at' => date('Y-m-d H:i:s', filemtime($file)),
                'created_ago' => \Carbon\Carbon::createFromTimestamp(filemtime($file))->diffForHumans(),
            ])
            ->sortByDesc('created_at')
            ->values()
            ->toArray();
    }

    private function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }
        return round($bytes, 1) . ' ' . $units[$i];
    }

    private function getRestoreInstructions(): string
    {
        return <<<'MD'
# Restore Instructions / Arahan Pemulihan

## English

### Steps to restore this backup on a new server:

1. **Extract** this ZIP file into your web server's document root (e.g., `/var/www/saf`)

2. **Install PHP dependencies:**
   ```bash
   composer install --no-dev --optimize-autoloader
   ```

3. **Install Node.js dependencies and build assets:**
   ```bash
   npm install
   npm run build
   ```

4. **Configure environment:**
   - Copy `.env.example` to `.env` (or edit the existing `.env`)
   - Update database credentials, APP_URL, and other settings for the new server
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

5. **Import the database:**
   ```bash
   mysql -u YOUR_USER -p YOUR_DATABASE < database.sql
   ```

6. **Set permissions:**
   ```bash
   chmod -R 775 storage bootstrap/cache
   chown -R www-data:www-data .
   ```

7. **Run Laravel optimizations:**
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

8. **Done!** Your application should now be running on the new server.

---

## Bahasa Melayu

### Langkah-langkah memulihkan backup ini di server baharu:

1. **Extract** fail ZIP ini ke dalam document root web server (cth: `/var/www/saf`)

2. **Install dependency PHP:**
   ```bash
   composer install --no-dev --optimize-autoloader
   ```

3. **Install dependency Node.js dan build aset:**
   ```bash
   npm install
   npm run build
   ```

4. **Konfigurasi environment:**
   - Salin `.env.example` ke `.env` (atau edit `.env` yang sedia ada)
   - Kemaskini maklumat database, APP_URL, dan tetapan lain untuk server baharu
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

5. **Import database:**
   ```bash
   mysql -u USER_ANDA -p DATABASE_ANDA < database.sql
   ```

6. **Tetapkan kebenaran fail:**
   ```bash
   chmod -R 775 storage bootstrap/cache
   chown -R www-data:www-data .
   ```

7. **Jalankan pengoptimuman Laravel:**
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

8. **Selesai!** Aplikasi anda sepatutnya sudah berjalan di server baharu.
MD;
    }
}
