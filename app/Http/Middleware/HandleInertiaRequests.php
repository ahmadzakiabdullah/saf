<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use App\Models\Announcement;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? $request->user()->only([
                    'id', 'name', 'username', 'email', 'role', 'status',
                    'avatar', 'faculty_id', 'notification_preferences',
                    'email_verified_at', 'two_factor_confirmed_at',
                    'created_at', 'updated_at',
                ]) + ['avatar_url' => $request->user()->avatar_url] : null,
                'roles' => fn () => $request->user()?->roles?->pluck('name')->toArray() ?? [],
                'permissions' => fn () => $request->user()?->getAllPermissions() ?? [],
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'notifications' => fn () => [
                'unread_count' => $request->user()?->unreadNotifications()?->count() ?? 0,
            ],
            'theme' => fn () => [
                'color' => Setting::get('theme_color', 'indigo'),
                'mode' => Setting::get('theme_mode', 'light'),
                'sidebar' => Setting::get('theme_sidebar', 'light'),
                'topbar' => Setting::get('theme_topbar', 'white'),
                'radius' => Setting::get('theme_radius', 'md'),
                'density' => Setting::get('theme_density', 'comfortable'),
                'sidebar_position' => Setting::get('theme_sidebar_position', 'fixed'),
            ],
        ];
    }
}
