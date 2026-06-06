<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class SessionController extends Controller
{
    /**
     * Show all active sessions.
     */
    public function index(Request $request)
    {
        $sessions = $this->getSessionsForUser($request->user()->id, $request->session()->getId());

        return Inertia::render('Security/Sessions', [
            'sessions' => $sessions,
            'currentSessionId' => $request->session()->getId(),
        ]);
    }

    /**
     * Revoke a specific session.
     */
    public function destroy(Request $request, string $sessionId)
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        // Don't allow revoking current session
        if ($sessionId === $request->session()->getId()) {
            return back()->with('error', 'Cannot revoke your current session. Use logout instead.');
        }

        DB::table('sessions')
            ->where('id', $sessionId)
            ->where('user_id', $request->user()->id)
            ->delete();

        return back()->with('success', 'Session has been revoked.');
    }

    /**
     * Revoke all other sessions (keep current).
     */
    public function destroyAll(Request $request)
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        DB::table('sessions')
            ->where('user_id', $request->user()->id)
            ->where('id', '!=', $request->session()->getId())
            ->delete();

        return back()->with('success', 'All other sessions have been revoked.');
    }

    // ─── Helpers ─────────────────────────────────────────

    /**
     * Get formatted sessions for a user.
     */
    private function getSessionsForUser(int $userId, string $currentSessionId): array
    {
        $sessions = DB::table('sessions')
            ->where('user_id', $userId)
            ->orderByDesc('last_activity')
            ->get();

        return $sessions->map(function ($session) use ($currentSessionId) {
            $agent = $this->parseUserAgent($session->user_agent ?? '');

            return [
                'id' => $session->id,
                'ip_address' => $session->ip_address,
                'is_current' => $session->id === $currentSessionId,
                'last_active' => Carbon::createFromTimestamp($session->last_activity)->diffForHumans(),
                'last_active_at' => Carbon::createFromTimestamp($session->last_activity)->toISOString(),
                'device' => $agent['device'],
                'browser' => $agent['browser'],
                'platform' => $agent['platform'],
            ];
        })->toArray();
    }

    /**
     * Parse user agent string into device/browser/platform.
     */
    private function parseUserAgent(string $userAgent): array
    {
        // Simple parser — no external dependency
        $browser = 'Unknown';
        $platform = 'Unknown';
        $device = 'Desktop';

        // Detect platform
        if (preg_match('/Windows/i', $userAgent)) $platform = 'Windows';
        elseif (preg_match('/Macintosh|Mac OS/i', $userAgent)) $platform = 'macOS';
        elseif (preg_match('/Linux/i', $userAgent)) $platform = 'Linux';
        elseif (preg_match('/Android/i', $userAgent)) { $platform = 'Android'; $device = 'Mobile'; }
        elseif (preg_match('/iPhone|iPad/i', $userAgent)) { $platform = 'iOS'; $device = 'Mobile'; }

        // Detect browser
        if (preg_match('/Edg\//i', $userAgent)) $browser = 'Edge';
        elseif (preg_match('/OPR|Opera/i', $userAgent)) $browser = 'Opera';
        elseif (preg_match('/Chrome/i', $userAgent)) $browser = 'Chrome';
        elseif (preg_match('/Firefox/i', $userAgent)) $browser = 'Firefox';
        elseif (preg_match('/Safari/i', $userAgent)) $browser = 'Safari';

        return compact('device', 'browser', 'platform');
    }
}
