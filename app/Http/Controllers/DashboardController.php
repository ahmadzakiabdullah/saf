<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Announcement;
use App\Models\Athlete;
use App\Models\Edition;
use App\Models\Faculty;
use App\Models\GameMatch;
use App\Models\MedalTally;
use App\Models\Official;
use App\Models\Participation;
use App\Models\Role;
use App\Models\Sport;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(\Illuminate\Http\Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->hasPermission('users.view') && $user->hasPermission('settings.general');

        if ($isAdmin) {
            return Inertia::render('Dashboard', [
                'isAdmin' => true,
                'dashboardRole' => 'admin',
                'stats' => $this->getUserStats(),
                'activityChart' => $this->getActivityChart(),
                'recentLogins' => $this->getRecentLogins(),
                'systemHealth' => $this->getSystemHealth(),
                'recentActivities' => $this->getRecentActivities(),
                'topUsers' => $this->getTopActiveUsers(),
                'announcements' => $this->getActiveAnnouncements($user),
                // SAF-specific data
                'editionOverview' => $this->getEditionOverview(),
                'safStats' => $this->getSafStats(),
                'facultyProgress' => $this->getFacultyProgress(),
                'sportOverview' => $this->getSportOverview(),
                'medalTally' => $this->getMedalTallyData(),
                'matchOverview' => $this->getMatchOverview(),
            ]);
        }

        // ─── Faculty Manager Dashboard ───────────────────
        if ($user->isFacultyManager() && $user->faculty_id) {
            return Inertia::render('Dashboard', [
                'isAdmin' => false,
                'dashboardRole' => 'faculty-manager',
                'faculty' => $user->faculty ? [
                    'id' => $user->faculty->id,
                    'name' => $user->faculty->name,
                    'short_name' => $user->faculty->short_name,
                    'logo_url' => $user->faculty->logo_url,
                ] : null,
                'managerData' => $this->getManagerDashboardData($user),
                'announcements' => $this->getActiveAnnouncements($user),
                'medalData' => $this->getFacultyMedalData($user->faculty_id),
                'matchData' => $this->getFacultyMatchData($user->faculty_id),
            ]);
        }

        // ─── Faculty Dean Dashboard ──────────────────────
        if ($user->isFacultyDean() && $user->faculty_id) {
            return Inertia::render('Dashboard', [
                'isAdmin' => false,
                'dashboardRole' => 'faculty-dean',
                'faculty' => $user->faculty ? [
                    'id' => $user->faculty->id,
                    'name' => $user->faculty->name,
                    'short_name' => $user->faculty->short_name,
                    'logo_url' => $user->faculty->logo_url,
                ] : null,
                'deanData' => $this->getDeanDashboardData($user),
                'announcements' => $this->getActiveAnnouncements($user),
                'medalData' => $this->getFacultyMedalData($user->faculty_id),
                'matchData' => $this->getFacultyMatchData($user->faculty_id),
            ]);
        }

        // ─── Default User Dashboard ─────────────────────
        return Inertia::render('Dashboard', [
            'isAdmin' => false,
            'dashboardRole' => 'user',
            'myStats' => $this->getMyStats($user),
            'myActivityChart' => $this->getMyActivityChart($user),
            'myRecentActivity' => $this->getMyRecentActivities($user),
            'myLoginHistory' => $this->getMyLoginHistory($user),
            'announcements' => $this->getActiveAnnouncements($user),
        ]);
    }

    // ─── 4.1 User Statistics ────────────────────────────

    private function getUserStats(): array
    {
        return Cache::remember('dashboard.user_stats', 60, function () {
            $today = Carbon::today();

            return [
                'total' => User::count(),
                'active' => User::where('status', 'active')->count(),
                'suspended' => User::where('status', 'suspended')->count(),
                'newToday' => User::whereDate('created_at', $today)->count(),
                'newThisWeek' => User::where('created_at', '>=', $today->copy()->startOfWeek())->count(),
                'newThisMonth' => User::where('created_at', '>=', $today->copy()->startOfMonth())->count(),
                'trashed' => User::onlyTrashed()->count(),
                'roles' => Role::withCount('users')->get()->map(fn ($r) => [
                    'name' => $r->display_name,
                    'count' => $r->users_count,
                ])->toArray(),
            ];
        });
    }

    // ─── 4.2 Activity Chart (7/30 days) ──────────────────

    private function getActivityChart(): array
    {
        // Last 30 days activity grouped by day
        $days30 = collect(range(29, 0))->map(function ($daysAgo) {
            $date = Carbon::today()->subDays($daysAgo);
            return [
                'date' => $date->format('d M'),
                'dateRaw' => $date->format('Y-m-d'),
                'count' => 0,
            ];
        })->keyBy('dateRaw');

        $activities = ActivityLog::where('created_at', '>=', Carbon::today()->subDays(30))
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->get();

        foreach ($activities as $a) {
            if ($days30->has($a->date)) {
                $days30->put($a->date, array_merge($days30->get($a->date), ['count' => $a->count]));
            }
        }

        // Also group by action type for the last 30 days
        $byAction = ActivityLog::where('created_at', '>=', Carbon::today()->subDays(30))
            ->select('action', DB::raw('COUNT(*) as count'))
            ->groupBy('action')
            ->orderByDesc('count')
            ->get()
            ->map(fn ($a) => ['action' => $a->action, 'count' => $a->count])
            ->toArray();

        return [
            'daily' => $days30->values()->toArray(),
            'byAction' => $byAction,
        ];
    }

    // ─── 4.3 Recent Logins ───────────────────────────────

    private function getRecentLogins(): array
    {
        return ActivityLog::with('user')
            ->where('action', 'login')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'user' => $log->user ? [
                    'id' => $log->user->id,
                    'name' => $log->user->name,
                    'username' => $log->user->username,
                    'avatar' => $log->user->avatar_url,
                ] : null,
                'ip_address' => $log->ip_address,
                'user_agent' => $this->parseUserAgent($log->user_agent),
                'time' => $log->created_at->diffForHumans(),
                'time_exact' => $log->created_at->format('d M Y, H:i:s'),
            ])
            ->toArray();
    }

    // ─── 4.4 System Health ───────────────────────────────

    private function getSystemHealth(): array
    {
        return Cache::remember('dashboard.system_health', 120, function () {
            // Disk usage
            $diskTotal = disk_total_space(base_path());
            $diskFree = disk_free_space(base_path());
            $diskUsed = $diskTotal - $diskFree;

            // Database size (MySQL)
            $dbSize = 0;
            try {
                $dbName = config('database.connections.mysql.database');
                $result = DB::select("SELECT SUM(data_length + index_length) as size FROM information_schema.tables WHERE table_schema = ?", [$dbName]);
                $dbSize = $result[0]->size ?? 0;
            } catch (\Throwable) {}

            // Storage usage
            $storagePath = storage_path();
            $storageSize = $this->getDirectorySize($storagePath);

            // Queue jobs
            $pendingJobs = 0;
            $failedJobs = 0;
            try {
                $pendingJobs = DB::table('jobs')->count();
                $failedJobs = DB::table('failed_jobs')->count();
            } catch (\Throwable) {}

            // Cache driver
            $cacheDriver = config('cache.default');

            // Total activity logs
            $totalLogs = ActivityLog::count();

            return [
                'disk' => [
                    'total' => $this->formatBytes($diskTotal),
                    'used' => $this->formatBytes($diskUsed),
                    'free' => $this->formatBytes($diskFree),
                    'percent' => $diskTotal > 0 ? round(($diskUsed / $diskTotal) * 100, 1) : 0,
                ],
                'database' => [
                    'size' => $this->formatBytes($dbSize),
                    'tables' => $this->getTableCount(),
                ],
                'storage' => [
                    'size' => $this->formatBytes($storageSize),
                ],
                'queue' => [
                    'pending' => $pendingJobs,
                    'failed' => $failedJobs,
                ],
                'cache' => [
                    'driver' => $cacheDriver,
                ],
                'logs' => [
                    'total' => $totalLogs,
                ],
                'php' => PHP_VERSION,
                'laravel' => \Illuminate\Foundation\Application::VERSION,
            ];
        });
    }

    // ─── Recent Activities ───────────────────────────────

    private function getRecentActivities(): array
    {
        return ActivityLog::with('user')
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'user' => $log->user ? [
                    'name' => $log->user->name,
                    'avatar' => $log->user->avatar_url,
                ] : null,
                'time' => $log->created_at->diffForHumans(),
            ])
            ->toArray();
    }

    // ─── Top Active Users ────────────────────────────────

    private function getTopActiveUsers(): array
    {
        return ActivityLog::select('user_id', DB::raw('COUNT(*) as activity_count'))
            ->where('created_at', '>=', Carbon::today()->subDays(30))
            ->whereNotNull('user_id')
            ->groupBy('user_id')
            ->orderByDesc('activity_count')
            ->limit(5)
            ->get()
            ->map(function ($row) {
                $user = User::find($row->user_id);
                return $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'avatar' => $user->avatar_url,
                    'count' => $row->activity_count,
                ] : null;
            })
            ->filter()
            ->values()
            ->toArray();
    }

    // ─── Helpers ─────────────────────────────────────────

    private function parseUserAgent(?string $ua): string
    {
        if (!$ua) return 'Unknown';

        // Simple browser detection
        if (str_contains($ua, 'Firefox')) return 'Firefox';
        if (str_contains($ua, 'Edg/')) return 'Edge';
        if (str_contains($ua, 'Chrome')) return 'Chrome';
        if (str_contains($ua, 'Safari')) return 'Safari';
        if (str_contains($ua, 'Opera') || str_contains($ua, 'OPR')) return 'Opera';

        return 'Other';
    }

    private function formatBytes(int|float $bytes, int $precision = 1): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $index = 0;

        while ($bytes >= 1024 && $index < count($units) - 1) {
            $bytes /= 1024;
            $index++;
        }

        return round($bytes, $precision) . ' ' . $units[$index];
    }

    private function getDirectorySize(string $path): int
    {
        $size = 0;
        try {
            $iterator = new \RecursiveIteratorIterator(
                new \RecursiveDirectoryIterator($path, \RecursiveDirectoryIterator::SKIP_DOTS),
                \RecursiveIteratorIterator::LEAVES_ONLY
            );
            foreach ($iterator as $file) {
                $size += $file->getSize();
            }
        } catch (\Throwable) {}

        return $size;
    }

    private function getTableCount(): int
    {
        try {
            $dbName = config('database.connections.mysql.database');
            $result = DB::select("SELECT COUNT(*) as cnt FROM information_schema.tables WHERE table_schema = ?", [$dbName]);
            return $result[0]->cnt ?? 0;
        } catch (\Throwable) {
            return 0;
        }
    }

    // ─── Active Announcements ────────────────────────────

    private function getActiveAnnouncements(User $user): array
    {
        return Announcement::active()
            ->forUser($user)
            ->with('author:id,name,avatar')
            ->orderByDesc('is_pinned')
            ->orderByDesc('priority')
            ->latest('published_at')
            ->take(5)
            ->get()
            ->map(function ($a) use ($user) {
                return [
                    'id' => $a->id,
                    'title' => $a->title,
                    'body' => str($a->body)->limit(150),
                    'priority' => $a->priority,
                    'is_pinned' => $a->is_pinned,
                    'is_read' => $a->isReadBy($user),
                    'author' => $a->author?->name,
                    'published_ago' => $a->published_at?->diffForHumans(),
                ];
            })
            ->toArray();
    }

    // ═══════════════════════════════════════════════════════
    // ─── SAF (Inter-Faculty Sports) Admin Data ──────────
    // ═══════════════════════════════════════════════════════

    /**
     * Active edition overview with countdown.
     */
    private function getEditionOverview(): ?array
    {
        $edition = Edition::current();

        if (!$edition) {
            return null;
        }

        $daysUntilEnd = $edition->registration_end
            ? now()->startOfDay()->diffInDays($edition->registration_end, false)
            : null;

        $daysUntilStart = $edition->start_date
            ? now()->startOfDay()->diffInDays($edition->start_date, false)
            : null;

        return [
            'id' => $edition->id,
            'name' => $edition->name,
            'year' => $edition->year,
            'theme' => $edition->theme,
            'logo_url' => $edition->logo_url,
            'status' => $edition->status,
            'status_label' => $edition->status_label,
            'is_registration_open' => $edition->is_registration_open,
            'start_date' => $edition->start_date?->format('d M Y'),
            'end_date' => $edition->end_date?->format('d M Y'),
            'registration_start' => $edition->registration_start?->format('d M Y'),
            'registration_end' => $edition->registration_end?->format('d M Y'),
            'days_until_reg_end' => $daysUntilEnd,
            'days_until_event' => $daysUntilStart,
        ];
    }

    /**
     * High-level SAF statistics across all faculties.
     */
    private function getSafStats(): array
    {
        $edition = Edition::current();

        if (!$edition) {
            return [
                'totalSports' => Sport::active()->count(),
                'totalFaculties' => Faculty::active()->count(),
                'totalParticipations' => 0,
                'statusBreakdown' => ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0],
                'totalAthletes' => 0,
                'totalOfficials' => 0,
                'completedRegistrations' => 0,
                'incompleteRegistrations' => 0,
            ];
        }

        $participations = Participation::with(['sport', 'athletes', 'officials'])
            ->forEdition($edition->id)
            ->get();

        $statusBreakdown = [
            'draft' => $participations->where('status', 'draft')->count(),
            'submitted' => $participations->where('status', 'submitted')->count(),
            'approved' => $participations->where('status', 'approved')->count(),
            'rejected' => $participations->where('status', 'rejected')->count(),
        ];

        $totalAthletes = 0;
        $totalOfficials = 0;
        $completedRegistrations = 0;
        $incompleteRegistrations = 0;

        foreach ($participations->where('status', 'approved') as $p) {
            $athleteCount = $p->athletes->where('status', '!=', 'withdrawn')->count();
            $officialCount = $p->officials->count();
            $totalAthletes += $athleteCount;
            $totalOfficials += $officialCount;

            if ($p->isRegistrationComplete()) {
                $completedRegistrations++;
            } else {
                $incompleteRegistrations++;
            }
        }

        return [
            'totalSports' => Sport::active()->count(),
            'totalFaculties' => Faculty::active()->count(),
            'totalParticipations' => $participations->count(),
            'statusBreakdown' => $statusBreakdown,
            'totalAthletes' => $totalAthletes,
            'totalOfficials' => $totalOfficials,
            'completedRegistrations' => $completedRegistrations,
            'incompleteRegistrations' => $incompleteRegistrations,
        ];
    }

    /**
     * Per-faculty progress summary for the active edition.
     */
    private function getFacultyProgress(): array
    {
        $edition = Edition::current();

        if (!$edition) {
            return [];
        }

        $faculties = Faculty::active()->orderBy('short_name')->get();

        $participations = Participation::with(['sport', 'athletes', 'officials'])
            ->forEdition($edition->id)
            ->get()
            ->groupBy('faculty_id');

        return $faculties->map(function ($faculty) use ($participations) {
            $fp = $participations->get($faculty->id, collect());

            $draft = $fp->where('status', 'draft')->count();
            $submitted = $fp->where('status', 'submitted')->count();
            $approved = $fp->where('status', 'approved')->count();
            $rejected = $fp->where('status', 'rejected')->count();

            $athletes = 0;
            $officials = 0;
            $completed = 0;

            foreach ($fp->where('status', 'approved') as $p) {
                $athletes += $p->athletes->where('status', '!=', 'withdrawn')->count();
                $officials += $p->officials->count();
                if ($p->isRegistrationComplete()) {
                    $completed++;
                }
            }

            $totalApproved = $approved ?: 1;
            $completionPercent = $approved > 0 ? round(($completed / $totalApproved) * 100, 1) : 0;

            return [
                'id' => $faculty->id,
                'name' => $faculty->name,
                'short_name' => $faculty->short_name,
                'logo_url' => $faculty->logo_url,
                'color' => $faculty->color,
                'total' => $fp->count(),
                'draft' => $draft,
                'submitted' => $submitted,
                'approved' => $approved,
                'rejected' => $rejected,
                'athletes' => $athletes,
                'officials' => $officials,
                'completed' => $completed,
                'completion_percent' => $completionPercent,
            ];
        })->toArray();
    }

    /**
     * Per-sport overview: how many faculties participating, athlete count.
     */
    private function getSportOverview(): array
    {
        $edition = Edition::current();

        if (!$edition) {
            return [];
        }

        $sports = Sport::active()->orderBy('name')->get();

        $participations = Participation::with(['athletes', 'officials'])
            ->forEdition($edition->id)
            ->get()
            ->groupBy('sport_id');

        return $sports->map(function ($sport) use ($participations) {
            $sp = $participations->get($sport->id, collect());

            $approvedCount = $sp->where('status', 'approved')->count();
            $submittedCount = $sp->where('status', 'submitted')->count();

            $athletes = 0;
            $officials = 0;
            foreach ($sp->where('status', 'approved') as $p) {
                $athletes += $p->athletes->where('status', '!=', 'withdrawn')->count();
                $officials += $p->officials->count();
            }

            $totalQuota = ($sport->quota_male + $sport->quota_female + $sport->managers) * $sp->where('status', 'approved')->count();

            return [
                'id' => $sport->id,
                'name' => $sport->name,
                'icon' => $sport->icon,
                'category' => $sport->category,
                'venue' => $sport->venue,
                'faculties_total' => $sp->count(),
                'faculties_approved' => $approvedCount,
                'faculties_pending' => $submittedCount,
                'athletes' => $athletes,
                'officials' => $officials,
                'total_registered' => $athletes + $officials,
                'total_quota' => $totalQuota,
                'fill_percent' => $totalQuota > 0 ? round((($athletes + $officials) / $totalQuota) * 100, 1) : 0,
            ];
        })->toArray();
    }

    // ═══════════════════════════════════════════════════════
    // ─── User-specific dashboard methods ─────────────────
    // ═══════════════════════════════════════════════════════

    private function getMyStats(User $user): array
    {
        $today = Carbon::today();

        $totalActivities = ActivityLog::where('user_id', $user->id)->count();
        $activitiesToday = ActivityLog::where('user_id', $user->id)
            ->whereDate('created_at', $today)
            ->count();
        $activitiesThisWeek = ActivityLog::where('user_id', $user->id)
            ->where('created_at', '>=', $today->copy()->startOfWeek())
            ->count();

        $totalLogins = ActivityLog::where('user_id', $user->id)
            ->where('action', 'login')
            ->count();
        $lastLogin = ActivityLog::where('user_id', $user->id)
            ->where('action', 'login')
            ->latest()
            ->first();

        $unreadAnnouncements = Announcement::active()
            ->forUser($user)
            ->whereDoesntHave('readers', fn ($q) => $q->where('user_id', $user->id))
            ->count();

        return [
            'total_activities' => $totalActivities,
            'activities_today' => $activitiesToday,
            'activities_this_week' => $activitiesThisWeek,
            'total_logins' => $totalLogins,
            'last_login' => $lastLogin ? $lastLogin->created_at->diffForHumans() : null,
            'last_login_exact' => $lastLogin ? $lastLogin->created_at->format('d M Y, H:i') : null,
            'unread_announcements' => $unreadAnnouncements,
            'account_status' => $user->status,
            'two_factor_enabled' => $user->hasTwoFactorEnabled(),
            'member_since' => $user->created_at->format('d M Y'),
            'member_days' => $user->created_at->diffInDays(now()),
            'roles' => $user->roles->pluck('display_name')->toArray(),
        ];
    }

    private function getMyActivityChart(User $user): array
    {
        $days30 = collect(range(29, 0))->map(function ($daysAgo) {
            $date = Carbon::today()->subDays($daysAgo);
            return [
                'date' => $date->format('d M'),
                'dateRaw' => $date->format('Y-m-d'),
                'count' => 0,
            ];
        })->keyBy('dateRaw');

        $activities = ActivityLog::where('user_id', $user->id)
            ->where('created_at', '>=', Carbon::today()->subDays(30))
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->get();

        foreach ($activities as $a) {
            if ($days30->has($a->date)) {
                $days30->put($a->date, array_merge($days30->get($a->date), ['count' => $a->count]));
            }
        }

        $byAction = ActivityLog::where('user_id', $user->id)
            ->where('created_at', '>=', Carbon::today()->subDays(30))
            ->select('action', DB::raw('COUNT(*) as count'))
            ->groupBy('action')
            ->orderByDesc('count')
            ->get()
            ->map(fn ($a) => ['action' => $a->action, 'count' => $a->count])
            ->toArray();

        return [
            'daily' => $days30->values()->toArray(),
            'byAction' => $byAction,
        ];
    }

    private function getMyRecentActivities(User $user): array
    {
        return ActivityLog::where('user_id', $user->id)
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'time' => $log->created_at->diffForHumans(),
                'time_exact' => $log->created_at->format('d M Y, H:i:s'),
            ])
            ->toArray();
    }

    private function getMyLoginHistory(User $user): array
    {
        return ActivityLog::where('user_id', $user->id)
            ->where('action', 'login')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'ip_address' => $log->ip_address,
                'user_agent' => $this->parseUserAgent($log->user_agent),
                'time' => $log->created_at->diffForHumans(),
                'time_exact' => $log->created_at->format('d M Y, H:i:s'),
            ])
            ->toArray();
    }

    // ═══════════════════════════════════════════════════════
    // ─── Faculty Manager Dashboard Data ──────────────────
    // ═══════════════════════════════════════════════════════

    private function getManagerDashboardData(User $user): array
    {
        $facultyId = $user->faculty_id;
        $edition = Edition::current();

        if (!$edition) {
            return [
                'edition' => null,
                'sportStats' => ['total' => 0, 'draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0],
                'registrationStats' => ['totalAthletes' => 0, 'totalOfficials' => 0, 'completedSports' => 0, 'pendingSports' => 0],
                'sports' => [],
                'recentActivity' => [],
            ];
        }

        $participations = Participation::with(['sport', 'athletes', 'officials'])
            ->forFaculty($facultyId)
            ->forEdition($edition->id)
            ->get();

        // Sport status breakdown
        $sportStats = [
            'total' => $participations->count(),
            'draft' => $participations->where('status', 'draft')->count(),
            'submitted' => $participations->where('status', 'submitted')->count(),
            'approved' => $participations->where('status', 'approved')->count(),
            'rejected' => $participations->where('status', 'rejected')->count(),
        ];

        // Registration stats for approved sports
        $approvedParticipations = $participations->where('status', 'approved');
        $totalAthletes = 0;
        $totalOfficials = 0;
        $completedSports = 0;
        $pendingSports = 0;

        foreach ($approvedParticipations as $p) {
            $athleteCount = $p->athletes->where('status', '!=', 'withdrawn')->count();
            $officialCount = $p->officials->count();
            $totalAthletes += $athleteCount;
            $totalOfficials += $officialCount;

            if ($p->isRegistrationComplete()) {
                $completedSports++;
            } else {
                $pendingSports++;
            }
        }

        $registrationStats = [
            'totalAthletes' => $totalAthletes,
            'totalOfficials' => $totalOfficials,
            'completedSports' => $completedSports,
            'pendingSports' => $pendingSports,
        ];

        // Per-sport details for approved participations
        $sports = $approvedParticipations->map(function ($p) {
            $sport = $p->sport;
            $maleCount = $p->athletes->where('gender', 'male')->where('status', '!=', 'withdrawn')->count();
            $femaleCount = $p->athletes->where('gender', 'female')->where('status', '!=', 'withdrawn')->count();
            $officialCount = $p->officials->count();

            return [
                'id' => $p->id,
                'sport_name' => $sport->name,
                'sport_icon' => $sport->icon,
                'sport_category' => $sport->category,
                'venue' => $sport->venue,
                'male_registered' => $maleCount,
                'male_quota' => $sport->quota_male ?? 0,
                'female_registered' => $femaleCount,
                'female_quota' => $sport->quota_female ?? 0,
                'officials_registered' => $officialCount,
                'officials_quota' => $sport->managers ?? 0,
                'is_complete' => $p->isRegistrationComplete(),
            ];
        })->values()->toArray();

        // Recent activity for this faculty
        $recentActivity = ActivityLog::where('user_id', $user->id)
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'time' => $log->created_at->diffForHumans(),
            ])
            ->toArray();

        return [
            'edition' => [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
                'is_registration_open' => $edition->is_registration_open,
                'registration_end' => $edition->registration_end?->format('d M Y'),
            ],
            'sportStats' => $sportStats,
            'registrationStats' => $registrationStats,
            'sports' => $sports,
            'recentActivity' => $recentActivity,
        ];
    }

    // ═══════════════════════════════════════════════════════
    // ─── Faculty Dean Dashboard Data ─────────────────────
    // ═══════════════════════════════════════════════════════

    private function getDeanDashboardData(User $user): array
    {
        $facultyId = $user->faculty_id;
        $edition = Edition::current();

        if (!$edition) {
            return [
                'edition' => null,
                'approvalStats' => ['pending' => 0, 'approved' => 0, 'rejected' => 0, 'total' => 0],
                'pendingApprovals' => [],
                'recentDecisions' => [],
                'facultyOverview' => [],
            ];
        }

        $participations = Participation::with(['sport', 'athletes', 'officials', 'submittedBy'])
            ->forFaculty($facultyId)
            ->forEdition($edition->id)
            ->get();

        // Approval statistics
        $approvalStats = [
            'pending' => $participations->where('status', 'submitted')->count(),
            'approved' => $participations->where('status', 'approved')->count(),
            'rejected' => $participations->where('status', 'rejected')->count(),
            'total' => $participations->count(),
        ];

        // Pending approvals detail
        $pendingApprovals = $participations->where('status', 'submitted')->map(function ($p) {
            return [
                'id' => $p->id,
                'sport_name' => $p->sport->name,
                'sport_icon' => $p->sport->icon,
                'sport_category' => $p->sport->category,
                'submitted_by' => $p->submittedBy?->name,
                'submitted_at' => $p->submitted_at?->diffForHumans(),
                'submitted_at_exact' => $p->submitted_at?->format('d M Y, H:i'),
            ];
        })->values()->toArray();

        // Recent decisions (approved or rejected)
        $recentDecisions = $participations->whereIn('status', ['approved', 'rejected'])
            ->sortByDesc(function ($p) {
                return $p->approved_at ?? $p->rejected_at;
            })
            ->take(10)
            ->map(function ($p) {
                return [
                    'id' => $p->id,
                    'sport_name' => $p->sport->name,
                    'sport_icon' => $p->sport->icon,
                    'status' => $p->status,
                    'remarks' => $p->remarks,
                    'decided_at' => ($p->approved_at ?? $p->rejected_at)?->diffForHumans(),
                    'decided_at_exact' => ($p->approved_at ?? $p->rejected_at)?->format('d M Y, H:i'),
                ];
            })->values()->toArray();

        // Faculty overview — registration progress for approved sports
        $facultyOverview = $participations->where('status', 'approved')->map(function ($p) {
            $sport = $p->sport;
            $athleteCount = $p->athletes->where('status', '!=', 'withdrawn')->count();
            $officialCount = $p->officials->count();
            $totalQuota = ($sport->quota_male ?? 0) + ($sport->quota_female ?? 0) + ($sport->managers ?? 0);
            $totalFilled = $athleteCount + $officialCount;

            return [
                'id' => $p->id,
                'sport_name' => $sport->name,
                'sport_icon' => $sport->icon,
                'athletes' => $athleteCount,
                'officials' => $officialCount,
                'total_filled' => $totalFilled,
                'total_quota' => $totalQuota,
                'progress_percent' => $totalQuota > 0 ? round(($totalFilled / $totalQuota) * 100, 1) : 0,
                'is_complete' => $p->isRegistrationComplete(),
            ];
        })->values()->toArray();

        return [
            'edition' => [
                'id' => $edition->id,
                'name' => $edition->name,
                'year' => $edition->year,
                'is_registration_open' => $edition->is_registration_open,
                'registration_end' => $edition->registration_end?->format('d M Y'),
            ],
            'approvalStats' => $approvalStats,
            'pendingApprovals' => $pendingApprovals,
            'recentDecisions' => $recentDecisions,
            'facultyOverview' => $facultyOverview,
        ];
    }

    // ═══════════════════════════════════════════════════════
    // ─── Medal & Match Dashboard Data ────────────────────
    // ═══════════════════════════════════════════════════════

    private function getFacultyMedalData(?int $facultyId): ?array
    {
        if (!$facultyId) return null;

        $edition = Edition::current();
        if (!$edition) return null;

        $tally = MedalTally::where('edition_id', $edition->id)
            ->where('faculty_id', $facultyId)
            ->first();

        if (!$tally) {
            return ['gold' => 0, 'silver' => 0, 'bronze' => 0, 'total_medals' => 0, 'total_points' => 0, 'rank' => null, 'total_faculties' => 0];
        }

        // Calculate rank
        $allTallies = MedalTally::where('edition_id', $edition->id)
            ->get()
            ->sortByDesc(fn ($t) => [$t->gold, $t->silver, $t->bronze, $t->total_points])
            ->values();

        $rank = $allTallies->search(fn ($t) => $t->faculty_id === $facultyId);

        return [
            'gold' => $tally->gold,
            'silver' => $tally->silver,
            'bronze' => $tally->bronze,
            'total_medals' => $tally->total_medals,
            'total_points' => $tally->total_points,
            'rank' => $rank !== false ? $rank + 1 : null,
            'total_faculties' => $allTallies->count(),
        ];
    }

    private function getFacultyMatchData(?int $facultyId): ?array
    {
        if (!$facultyId) return null;

        $edition = Edition::current();
        if (!$edition) return null;

        $matches = GameMatch::where('edition_id', $edition->id)
            ->where(fn ($q) => $q->where('faculty_a_id', $facultyId)->orWhere('faculty_b_id', $facultyId))
            ->with(['result', 'sport', 'facultyA', 'facultyB'])
            ->orderBy('match_date')
            ->orderBy('match_time')
            ->get();

        $total = $matches->count();
        $completed = $matches->where('status', 'completed')->count();
        $upcoming = $matches->where('status', 'scheduled')->count();

        $wins = 0;
        $draws = 0;
        $losses = 0;

        foreach ($matches->where('status', 'completed') as $m) {
            if (!$m->result) continue;
            if ($m->result->is_draw) {
                $draws++;
            } elseif ($m->result->winner_faculty_id === $facultyId) {
                $wins++;
            } else {
                $losses++;
            }
        }

        // Upcoming matches (next 5)
        $upcomingMatches = $matches->where('status', 'scheduled')
            ->take(5)
            ->map(fn ($m) => [
                'id' => $m->id,
                'sport_name' => $m->sport->name,
                'sport_icon' => $m->sport->icon,
                'opponent' => $m->faculty_a_id === $facultyId
                    ? ($m->facultyB?->short_name ?? 'TBD')
                    : ($m->facultyA?->short_name ?? 'TBD'),
                'opponent_logo' => $m->faculty_a_id === $facultyId
                    ? $m->facultyB?->logo_url
                    : $m->facultyA?->logo_url,
                'match_date' => $m->match_date?->format('d M'),
                'match_time' => $m->match_time ? substr($m->match_time, 0, 5) : null,
                'venue' => $m->venue,
                'round' => $m->round,
            ])->values()->toArray();

        // Recent results (last 5)
        $recentResults = $matches->where('status', 'completed')
            ->sortByDesc('match_date')
            ->take(5)
            ->map(fn ($m) => [
                'id' => $m->id,
                'sport_name' => $m->sport->name,
                'sport_icon' => $m->sport->icon,
                'faculty_a' => $m->facultyA?->short_name ?? 'TBD',
                'faculty_b' => $m->facultyB?->short_name ?? 'TBD',
                'score_a' => $m->result?->faculty_a_score,
                'score_b' => $m->result?->faculty_b_score,
                'result' => $m->result?->is_draw ? 'draw' : ($m->result?->winner_faculty_id === $facultyId ? 'win' : 'loss'),
                'match_date' => $m->match_date?->format('d M'),
            ])->values()->toArray();

        return [
            'total' => $total,
            'completed' => $completed,
            'upcoming' => $upcoming,
            'wins' => $wins,
            'draws' => $draws,
            'losses' => $losses,
            'upcomingMatches' => $upcomingMatches,
            'recentResults' => $recentResults,
        ];
    }

    private function getMedalTallyData(): array
    {
        $edition = Edition::current();
        if (!$edition) return [];

        return MedalTally::where('edition_id', $edition->id)
            ->with('faculty')
            ->get()
            ->sortByDesc(fn ($t) => [$t->gold, $t->silver, $t->bronze, $t->total_points])
            ->values()
            ->map(fn ($t) => [
                'faculty_id' => $t->faculty_id,
                'faculty_name' => $t->faculty->name,
                'faculty_short_name' => $t->faculty->short_name,
                'faculty_color' => $t->faculty->color,
                'faculty_logo_url' => $t->faculty->logo_url,
                'gold' => $t->gold,
                'silver' => $t->silver,
                'bronze' => $t->bronze,
                'total_medals' => $t->total_medals,
                'total_points' => $t->total_points,
            ])->toArray();
    }

    private function getMatchOverview(): array
    {
        $edition = Edition::current();
        if (!$edition) return ['total' => 0, 'completed' => 0, 'scheduled' => 0, 'live' => 0];

        return [
            'total' => GameMatch::where('edition_id', $edition->id)->count(),
            'completed' => GameMatch::where('edition_id', $edition->id)->where('status', 'completed')->count(),
            'scheduled' => GameMatch::where('edition_id', $edition->id)->where('status', 'scheduled')->count(),
            'live' => GameMatch::where('edition_id', $edition->id)->where('status', 'live')->count(),
        ];
    }
}
