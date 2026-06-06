<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    /**
     * Routes that bypass maintenance mode.
     */
    private array $except = [
        'login',
        'logout',
        'two-factor.challenge',
        'two-factor.challenge.verify',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        if (!$this->isMaintenanceMode()) {
            return $next($request);
        }

        // Allow bypass via token in query string or cookie
        $bypassToken = Setting::get('maintenance_bypass_token', '');
        if ($bypassToken && $request->query('bypass') === $bypassToken) {
            // Set cookie for 2 hours
            cookie()->queue('maintenance_bypass', $bypassToken, 120);
            return $next($request);
        }

        if ($bypassToken && $request->cookie('maintenance_bypass') === $bypassToken) {
            return $next($request);
        }

        // Allow admins to bypass
        if ($request->user() && $request->user()->isAdmin()) {
            return $next($request);
        }

        // Allow certain routes
        if ($request->routeIs(...$this->except)) {
            return $next($request);
        }

        $message = Setting::get('maintenance_message', 'System is under maintenance. Please check back later.');

        return Inertia::render('Maintenance', [
            'message' => $message,
        ])->toResponse($request)->setStatusCode(503);
    }

    private function isMaintenanceMode(): bool
    {
        return (bool) Setting::get('maintenance_mode', false);
    }
}
