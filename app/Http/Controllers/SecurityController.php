<?php

namespace App\Http\Controllers;

use App\Models\LoginAttempt;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SecurityController extends Controller
{
    /**
     * Show security settings page.
     */
    public function index()
    {
        $settings = Setting::allAsArray();

        return Inertia::render('Settings/Security', [
            'settings' => [
                // Password policy
                'password_min_length' => (int) ($settings['password_min_length'] ?? 8),
                'password_require_uppercase' => (bool) ($settings['password_require_uppercase'] ?? true),
                'password_require_lowercase' => (bool) ($settings['password_require_lowercase'] ?? true),
                'password_require_numbers' => (bool) ($settings['password_require_numbers'] ?? true),
                'password_require_symbols' => (bool) ($settings['password_require_symbols'] ?? false),
                'password_expiry_days' => (int) ($settings['password_expiry_days'] ?? 0),
                'password_history_count' => (int) ($settings['password_history_count'] ?? 0),

                // Login throttling
                'security_max_login_attempts' => (int) ($settings['security_max_login_attempts'] ?? 5),
                'security_lockout_minutes' => (int) ($settings['security_lockout_minutes'] ?? 15),

                // Session
                'session_lifetime' => (int) ($settings['session_lifetime'] ?? 120),

                // Maintenance
                'maintenance_mode' => (bool) ($settings['maintenance_mode'] ?? false),
                'maintenance_message' => $settings['maintenance_message'] ?? 'System is under maintenance. Please check back later.',
                'maintenance_bypass_token' => $settings['maintenance_bypass_token'] ?? '',
            ],
            'loginStats' => $this->getLoginStats(),
        ]);
    }

    /**
     * Update security settings.
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'password_min_length' => 'required|integer|min:6|max:128',
            'password_require_uppercase' => 'boolean',
            'password_require_lowercase' => 'boolean',
            'password_require_numbers' => 'boolean',
            'password_require_symbols' => 'boolean',
            'password_expiry_days' => 'required|integer|min:0|max:365',
            'password_history_count' => 'required|integer|min:0|max:24',
            'security_max_login_attempts' => 'required|integer|min:3|max:20',
            'security_lockout_minutes' => 'required|integer|min:1|max:1440',
            'session_lifetime' => 'required|integer|min:5|max:1440',
            'maintenance_mode' => 'boolean',
            'maintenance_message' => 'nullable|string|max:500',
            'maintenance_bypass_token' => 'nullable|string|max:64',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, is_bool($value) ? ($value ? '1' : '0') : (string) $value);
        }

        return back()->with('success', 'Security settings updated successfully.');
    }

    /**
     * Get login attempt statistics.
     */
    private function getLoginStats(): array
    {
        return [
            'total_today' => LoginAttempt::whereDate('created_at', today())->count(),
            'failed_today' => LoginAttempt::whereDate('created_at', today())->failed()->count(),
            'successful_today' => LoginAttempt::whereDate('created_at', today())->successful()->count(),
            'total_week' => LoginAttempt::where('created_at', '>=', now()->startOfWeek())->count(),
            'failed_week' => LoginAttempt::where('created_at', '>=', now()->startOfWeek())->failed()->count(),
        ];
    }
}
