<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SettingsController extends Controller
{
    /**
     * Available system fonts.
     */
    private const FONTS = [
        'Inter'        => 'Inter',
        'Figtree'      => 'Figtree',
        'Poppins'      => 'Poppins',
        'Roboto'       => 'Roboto',
        'Open Sans'    => 'Open Sans',
        'Nunito'       => 'Nunito',
        'Lato'         => 'Lato',
        'Montserrat'   => 'Montserrat',
        'Source Sans 3' => 'Source Sans 3',
        'Raleway'      => 'Raleway',
    ];

    /**
     * Common timezones grouped by region.
     */
    private const TIMEZONES = [
        'UTC'              => 'UTC (±00:00)',
        'Asia/Kuala_Lumpur' => 'Asia/Kuala Lumpur (MYT +08:00)',
        'Asia/Singapore'   => 'Asia/Singapore (SGT +08:00)',
        'Asia/Jakarta'     => 'Asia/Jakarta (WIB +07:00)',
        'Asia/Bangkok'     => 'Asia/Bangkok (ICT +07:00)',
        'Asia/Tokyo'       => 'Asia/Tokyo (JST +09:00)',
        'Asia/Shanghai'    => 'Asia/Shanghai (CST +08:00)',
        'Asia/Kolkata'     => 'Asia/Kolkata (IST +05:30)',
        'Asia/Dubai'       => 'Asia/Dubai (GST +04:00)',
        'Europe/London'    => 'Europe/London (GMT/BST)',
        'Europe/Paris'     => 'Europe/Paris (CET +01:00)',
        'America/New_York' => 'America/New York (EST -05:00)',
        'America/Chicago'  => 'America/Chicago (CST -06:00)',
        'America/Los_Angeles' => 'America/Los Angeles (PST -08:00)',
        'Australia/Sydney' => 'Australia/Sydney (AEST +10:00)',
        'Pacific/Auckland' => 'Pacific/Auckland (NZST +12:00)',
    ];

    /**
     * Show general settings page.
     */
    public function index()
    {
        $settings = Setting::allAsArray();

        return Inertia::render('Settings/General', [
            'settings' => [
                'site_font'     => $settings['site_font'] ?? 'Inter',
                'site_timezone' => $settings['site_timezone'] ?? 'UTC',
                'site_favicon'  => $settings['site_favicon'] ?? null,
                'site_logo'     => $settings['site_logo'] ?? null,
            ],
            'fonts'     => self::FONTS,
            'timezones' => self::TIMEZONES,
        ]);
    }

    /**
     * Update general settings.
     */
    public function update(Request $request)
    {
        $request->validate([
            'site_font'     => 'required|string|max:100',
            'site_timezone' => 'required|string|timezone',
            'site_favicon'  => 'nullable|image|mimes:ico,png,jpg|max:512',
            'site_logo'     => 'nullable|image|mimes:png,jpg,webp|max:2048',
        ]);

        // Font
        Setting::set('site_font', $request->input('site_font'));

        // Timezone
        Setting::set('site_timezone', $request->input('site_timezone'));

        // Favicon upload
        if ($request->hasFile('site_favicon')) {
            // Delete old
            $oldFavicon = Setting::get('site_favicon');
            if ($oldFavicon) {
                Storage::disk('public')->delete($oldFavicon);
            }

            $path = $request->file('site_favicon')->store('settings', 'public');
            Setting::set('site_favicon', $path);
        }

        // Logo upload
        if ($request->hasFile('site_logo')) {
            // Delete old
            $oldLogo = Setting::get('site_logo');
            if ($oldLogo) {
                Storage::disk('public')->delete($oldLogo);
            }

            $path = $request->file('site_logo')->store('settings', 'public');
            Setting::set('site_logo', $path);
        }

        return redirect()->route('settings.general')->with('success', 'Settings updated successfully.');
    }

    /**
     * Remove favicon.
     */
    public function removeFavicon()
    {
        $oldFavicon = Setting::get('site_favicon');
        if ($oldFavicon) {
            Storage::disk('public')->delete($oldFavicon);
        }
        Setting::set('site_favicon', null);

        return redirect()->route('settings.general')->with('success', 'Favicon removed.');
    }

    /**
     * Remove logo.
     */
    public function removeLogo()
    {
        $oldLogo = Setting::get('site_logo');
        if ($oldLogo) {
            Storage::disk('public')->delete($oldLogo);
        }
        Setting::set('site_logo', null);

        return redirect()->route('settings.general')->with('success', 'Logo removed.');
    }

    /**
     * Backup settings to JSON download.
     */
    public function backup()
    {
        $settings = Setting::allAsArray();

        return response()->json($settings)
            ->header('Content-Disposition', 'attachment; filename="settings-backup-' . now()->format('Y-m-d-His') . '.json"');
    }

    /**
     * Restore settings from JSON upload.
     */
    public function restore(Request $request)
    {
        $request->validate([
            'backup_file' => 'required|file|mimes:json|max:1024',
        ]);

        $content = file_get_contents($request->file('backup_file')->getRealPath());
        $data = json_decode($content, true);

        if (!is_array($data)) {
            return redirect()->route('settings.general')->with('error', 'Invalid backup file.');
        }

        $allowedKeys = ['site_font', 'site_timezone'];

        foreach ($allowedKeys as $key) {
            if (isset($data[$key])) {
                Setting::set($key, $data[$key]);
            }
        }

        return redirect()->route('settings.general')->with('success', 'Settings restored successfully.');
    }
}
