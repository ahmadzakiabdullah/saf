<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ThemeController extends Controller
{
    /**
     * Available color presets.
     */
    private const COLOR_PRESETS = [
        'indigo'  => ['primary' => '#6366f1', 'label' => 'Indigo'],
        'blue'    => ['primary' => '#3b82f6', 'label' => 'Blue'],
        'violet'  => ['primary' => '#8b5cf6', 'label' => 'Violet'],
        'purple'  => ['primary' => '#a855f7', 'label' => 'Purple'],
        'pink'    => ['primary' => '#ec4899', 'label' => 'Pink'],
        'rose'    => ['primary' => '#f43f5e', 'label' => 'Rose'],
        'red'     => ['primary' => '#ef4444', 'label' => 'Red'],
        'orange'  => ['primary' => '#f97316', 'label' => 'Orange'],
        'amber'   => ['primary' => '#f59e0b', 'label' => 'Amber'],
        'emerald' => ['primary' => '#10b981', 'label' => 'Emerald'],
        'teal'    => ['primary' => '#14b8a6', 'label' => 'Teal'],
        'cyan'    => ['primary' => '#06b6d4', 'label' => 'Cyan'],
        'sky'     => ['primary' => '#0ea5e9', 'label' => 'Sky'],
        'slate'   => ['primary' => '#64748b', 'label' => 'Slate'],
    ];

    /**
     * Show theme settings page.
     */
    public function index()
    {
        $settings = Setting::allAsArray();

        return Inertia::render('Settings/Theme', [
            'settings' => [
                'theme_mode'           => $settings['theme_mode'] ?? 'light',
                'theme_color'          => $settings['theme_color'] ?? 'indigo',
                'theme_sidebar'        => $settings['theme_sidebar'] ?? 'light',
                'theme_topbar'         => $settings['theme_topbar'] ?? 'white',
                'theme_radius'         => $settings['theme_radius'] ?? 'md',
                'theme_density'        => $settings['theme_density'] ?? 'comfortable',
                'theme_sidebar_position' => $settings['theme_sidebar_position'] ?? 'fixed',
            ],
            'colorPresets' => self::COLOR_PRESETS,
        ]);
    }

    /**
     * Update theme settings.
     */
    public function update(Request $request)
    {
        $request->validate([
            'theme_mode'           => 'required|in:light,dark,system',
            'theme_color'          => 'required|string|max:50',
            'theme_sidebar'        => 'required|in:light,dark',
            'theme_topbar'         => 'required|in:white,colored,dark',
            'theme_radius'         => 'required|in:none,sm,md,lg,xl',
            'theme_density'        => 'required|in:compact,comfortable,spacious',
            'theme_sidebar_position' => 'required|in:fixed,sticky',
        ]);

        $keys = [
            'theme_mode',
            'theme_color',
            'theme_sidebar',
            'theme_topbar',
            'theme_radius',
            'theme_density',
            'theme_sidebar_position',
        ];

        foreach ($keys as $key) {
            Setting::set($key, $request->input($key));
        }

        return redirect()->route('settings.theme')->with('success', 'Theme settings updated successfully.');
    }

    /**
     * Reset theme to defaults.
     */
    public function reset()
    {
        $defaults = [
            'theme_mode'           => 'light',
            'theme_color'          => 'indigo',
            'theme_sidebar'        => 'light',
            'theme_topbar'         => 'white',
            'theme_radius'         => 'md',
            'theme_density'        => 'comfortable',
            'theme_sidebar_position' => 'fixed',
        ];

        foreach ($defaults as $key => $value) {
            Setting::set($key, $value);
        }

        return redirect()->route('settings.theme')->with('success', 'Theme reset to defaults.');
    }
}
