<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\ThemeController;
use App\Http\Controllers\VersionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\EmailLogController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\TwoFactorController;
use App\Http\Controllers\SessionController;
use App\Http\Controllers\SecurityController;
use App\Http\Controllers\HealthCheckController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\SportController;
use App\Http\Controllers\EditionController;
use App\Http\Controllers\ParticipationController;
use App\Http\Controllers\ApprovalController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\MedalTallyController;
use App\Http\Controllers\ScoreboardController;
use App\Http\Controllers\Auth\TwoFactorChallengeController;
use Illuminate\Support\Facades\Route;

Route::get('/', [ScoreboardController::class, 'home'])->name('home');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

// ─── Health Check (public JSON) ──────────────────────
Route::get('/health', [HealthCheckController::class, 'check'])->name('health.check');

// ─── Public Scoreboard (no auth required) ────────────
Route::get('/scoreboard', [ScoreboardController::class, 'index'])->name('scoreboard');
Route::get('/scoreboard/results', [ScoreboardController::class, 'results'])->name('scoreboard.results');
Route::get('/lookup', [ScoreboardController::class, 'lookup'])->name('lookup');

// ─── 2FA Challenge (during login flow) ──────────────
Route::get('/two-factor-challenge', [TwoFactorChallengeController::class, 'create'])->name('two-factor.challenge');
Route::post('/two-factor-challenge', [TwoFactorChallengeController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('two-factor.challenge.verify');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar');
    Route::delete('/profile/avatar', [ProfileController::class, 'removeAvatar'])->name('profile.avatar.remove');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/activity-logs', [ActivityLogController::class, 'index'])
        ->middleware('permission:activity-logs.view')
        ->name('activity-logs.index');

    // Settings (admin only)
    Route::middleware('permission:settings.general')->group(function () {
        Route::get('/settings/general', [SettingsController::class, 'index'])->name('settings.general');
        Route::post('/settings/general', [SettingsController::class, 'update'])->name('settings.general.update');
        Route::delete('/settings/favicon', [SettingsController::class, 'removeFavicon'])->name('settings.remove-favicon');
        Route::delete('/settings/logo', [SettingsController::class, 'removeLogo'])->name('settings.remove-logo');
        Route::get('/settings/backup', [SettingsController::class, 'backup'])->name('settings.backup');
        Route::post('/settings/restore', [SettingsController::class, 'restore'])->name('settings.restore');
        Route::get('/settings/theme', [ThemeController::class, 'index'])->name('settings.theme');
        Route::post('/settings/theme', [ThemeController::class, 'update'])->name('settings.theme.update');
        Route::post('/settings/theme/reset', [ThemeController::class, 'reset'])->name('settings.theme.reset');
        Route::get('/settings/version', [VersionController::class, 'index'])->name('settings.version');
    });

    // ─── Security Settings ───────────────────────────────
    Route::middleware('permission:settings.general')->group(function () {
        Route::get('/settings/security', [SecurityController::class, 'index'])->name('settings.security');
        Route::post('/settings/security', [SecurityController::class, 'update'])->name('settings.security.update');
    });

    // ─── System Health ───────────────────────────────────
    Route::get('/settings/health', [HealthCheckController::class, 'index'])
        ->middleware('permission:settings.general')
        ->name('settings.health');

    // ─── Database Backups ────────────────────────────────
    Route::middleware('permission:settings.backup')->group(function () {
        Route::get('/settings/backups', [BackupController::class, 'index'])->name('settings.backups');
        Route::post('/settings/backups', [BackupController::class, 'create'])->name('settings.backups.create');
        Route::post('/settings/backups/full', [BackupController::class, 'createFull'])->name('settings.backups.create-full');
        Route::get('/settings/backups/{filename}', [BackupController::class, 'download'])->name('settings.backups.download');
        Route::delete('/settings/backups/{filename}', [BackupController::class, 'destroy'])->name('settings.backups.destroy');
    });

    // ─── Two-Factor Authentication ───────────────────────
    Route::get('/security/two-factor', [TwoFactorController::class, 'index'])->name('two-factor.index');
    Route::post('/security/two-factor/enable', [TwoFactorController::class, 'enable'])->name('two-factor.enable');
    Route::get('/security/two-factor/setup', [TwoFactorController::class, 'setup'])->name('two-factor.setup');
    Route::post('/security/two-factor/confirm', [TwoFactorController::class, 'confirm'])->name('two-factor.confirm');
    Route::get('/security/two-factor/recovery-codes', [TwoFactorController::class, 'recoveryCodes'])->name('two-factor.recovery-codes');
    Route::post('/security/two-factor/recovery-codes', [TwoFactorController::class, 'regenerateRecoveryCodes'])->name('two-factor.regenerate-codes');
    Route::delete('/security/two-factor', [TwoFactorController::class, 'disable'])->name('two-factor.disable');

    // ─── Session Management ──────────────────────────────
    Route::get('/security/sessions', [SessionController::class, 'index'])->name('sessions.index');
    Route::delete('/security/sessions/{session}', [SessionController::class, 'destroy'])->name('sessions.destroy');
    Route::delete('/security/sessions', [SessionController::class, 'destroyAll'])->name('sessions.destroy-all');

    // ─── Notifications ───────────────────────────────────
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::get('/notifications/dropdown', [NotificationController::class, 'dropdown'])->name('notifications.dropdown');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy'])->name('notifications.destroy');
    Route::delete('/notifications/read/clear', [NotificationController::class, 'destroyRead'])->name('notifications.clear-read');
    Route::post('/notifications/preferences', [NotificationController::class, 'updatePreferences'])->name('notifications.preferences');

    // ─── Announcements ───────────────────────────────────
    Route::get('/announcements', [AnnouncementController::class, 'index'])->name('announcements.index');

    Route::middleware('permission:users.create')->group(function () {
        Route::get('/announcements/create', [AnnouncementController::class, 'create'])->name('announcements.create');
        Route::post('/announcements', [AnnouncementController::class, 'store'])->name('announcements.store');
        Route::get('/announcements/{announcement}/edit', [AnnouncementController::class, 'edit'])->name('announcements.edit');
        Route::put('/announcements/{announcement}', [AnnouncementController::class, 'update'])->name('announcements.update');
        Route::delete('/announcements/{announcement}', [AnnouncementController::class, 'destroy'])->name('announcements.destroy');
    });

    Route::get('/announcements/{announcement}', [AnnouncementController::class, 'show'])->name('announcements.show');
    Route::post('/announcements/{announcement}/read', [AnnouncementController::class, 'markAsRead'])->name('announcements.read');

    // ─── Email Logs ──────────────────────────────────────
    Route::middleware('permission:activity-logs.view')->group(function () {
        Route::get('/email-logs', [EmailLogController::class, 'index'])->name('email-logs.index');
        Route::post('/email-logs/cleanup', [EmailLogController::class, 'cleanup'])->name('email-logs.cleanup');
    });

    // ─── Users Management ────────────────────────────────
    Route::middleware('permission:users.view')->group(function () {
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::get('/users/export', [UserController::class, 'export'])->name('users.export');
        Route::get('/users/{user}/activity', [UserController::class, 'activity'])->name('users.activity');
    });

    Route::middleware('permission:users.create')->group(function () {
        Route::get('/users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::post('/users/import', [UserController::class, 'import'])->name('users.import');
    });

    Route::middleware('permission:users.edit')->group(function () {
        Route::get('/users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
        Route::patch('/users/{user}/update-role', [UserController::class, 'updateRole'])->name('users.update-role');
        Route::delete('/users/{user}/avatar', [UserController::class, 'removeAvatar'])->name('users.remove-avatar');
    });

    Route::middleware('permission:users.delete')->group(function () {
        Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
        Route::post('/users/{user}/restore', [UserController::class, 'restore'])->name('users.restore');
        Route::delete('/users/{user}/force-delete', [UserController::class, 'forceDelete'])->name('users.force-delete');
    });

    // ─── Roles Management ────────────────────────────────
    Route::middleware('permission:roles.view')->group(function () {
        Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
    });

    Route::middleware('permission:roles.create')->group(function () {
        Route::get('/roles/create', [RoleController::class, 'create'])->name('roles.create');
        Route::post('/roles', [RoleController::class, 'store'])->name('roles.store');
    });

    Route::middleware('permission:roles.edit')->group(function () {
        Route::get('/roles/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit');
        Route::put('/roles/{role}', [RoleController::class, 'update'])->name('roles.update');
    });

    Route::middleware('permission:roles.delete')->group(function () {
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');
    });

    // ─── Faculties Management ────────────────────────────
    Route::middleware('permission:faculties.view')->group(function () {
        Route::get('/faculties', [FacultyController::class, 'index'])->name('faculties.index');
    });

    Route::middleware('permission:faculties.create')->group(function () {
        Route::get('/faculties/create', [FacultyController::class, 'create'])->name('faculties.create');
        Route::post('/faculties', [FacultyController::class, 'store'])->name('faculties.store');
    });

    Route::middleware('permission:faculties.edit')->group(function () {
        Route::get('/faculties/{faculty}/edit', [FacultyController::class, 'edit'])->name('faculties.edit');
        Route::put('/faculties/{faculty}', [FacultyController::class, 'update'])->name('faculties.update');
    });

    Route::middleware('permission:faculties.delete')->group(function () {
        Route::delete('/faculties/{faculty}', [FacultyController::class, 'destroy'])->name('faculties.destroy');
    });

    // ─── Sports Management ───────────────────────────────
    Route::middleware('permission:sports.view')->group(function () {
        Route::get('/sports', [SportController::class, 'index'])->name('sports.index');
    });

    Route::middleware('permission:sports.create')->group(function () {
        Route::get('/sports/create', [SportController::class, 'create'])->name('sports.create');
        Route::post('/sports', [SportController::class, 'store'])->name('sports.store');
    });

    Route::middleware('permission:sports.edit')->group(function () {
        Route::get('/sports/{sport}/edit', [SportController::class, 'edit'])->name('sports.edit');
        Route::put('/sports/{sport}', [SportController::class, 'update'])->name('sports.update');
    });

    Route::middleware('permission:sports.delete')->group(function () {
        Route::delete('/sports/{sport}', [SportController::class, 'destroy'])->name('sports.destroy');
    });

    // ─── Editions Management ─────────────────────────────
    Route::middleware('permission:editions.view')->group(function () {
        Route::get('/editions', [EditionController::class, 'index'])->name('editions.index');
    });

    Route::middleware('permission:editions.create')->group(function () {
        Route::get('/editions/create', [EditionController::class, 'create'])->name('editions.create');
        Route::post('/editions', [EditionController::class, 'store'])->name('editions.store');
    });

    Route::middleware('permission:editions.edit')->group(function () {
        Route::get('/editions/{edition}/edit', [EditionController::class, 'edit'])->name('editions.edit');
        Route::put('/editions/{edition}', [EditionController::class, 'update'])->name('editions.update');
        Route::patch('/editions/{edition}/set-active', [EditionController::class, 'setActive'])->name('editions.set-active');
    });

    Route::middleware('permission:editions.delete')->group(function () {
        Route::delete('/editions/{edition}', [EditionController::class, 'destroy'])->name('editions.destroy');
    });

    // ─── Participations (Faculty Manager: sport selection & registration) ─
    Route::middleware('permission:registrations.view')->group(function () {
        Route::get('/participations', [ParticipationController::class, 'index'])->name('participations.index');
        Route::get('/participations/export-confirmation', [ParticipationController::class, 'exportConfirmation'])->name('participations.export-confirmation');
    });

    Route::middleware('permission:registrations.edit')->group(function () {
        Route::get('/registrations', [ParticipationController::class, 'registrationIndex'])->name('registrations.index');
    });

    Route::middleware('permission:registrations.create')->group(function () {
        Route::post('/participations/{sport}/toggle', [ParticipationController::class, 'toggle'])->name('participations.toggle');
    });

    Route::middleware('permission:registrations.submit')->group(function () {
        Route::post('/participations/submit', [ParticipationController::class, 'submit'])->name('participations.submit');
    });

    Route::middleware('permission:registrations.edit')->group(function () {
        Route::get('/participations/{participation}/register', [ParticipationController::class, 'register'])->name('participations.register');
        Route::get('/participations/{participation}/export-pdf', [ParticipationController::class, 'exportPdf'])->name('participations.export-pdf');
    });

    Route::middleware('permission:athletes.create')->group(function () {
        Route::post('/participations/{participation}/athletes', [ParticipationController::class, 'storeAthlete'])->name('participations.athletes.store');
    });

    Route::middleware('permission:athletes.edit')->group(function () {
        Route::put('/participations/{participation}/athletes/{athlete}', [ParticipationController::class, 'updateAthlete'])->name('participations.athletes.update');
    });

    Route::middleware('permission:athletes.delete')->group(function () {
        Route::delete('/participations/{participation}/athletes/{athlete}', [ParticipationController::class, 'destroyAthlete'])->name('participations.athletes.destroy');
    });

    Route::middleware('permission:officials.create')->group(function () {
        Route::post('/participations/{participation}/officials', [ParticipationController::class, 'storeOfficial'])->name('participations.officials.store');
    });

    Route::middleware('permission:officials.edit')->group(function () {
        Route::put('/participations/{participation}/officials/{official}', [ParticipationController::class, 'updateOfficial'])->name('participations.officials.update');
    });

    Route::middleware('permission:officials.delete')->group(function () {
        Route::delete('/participations/{participation}/officials/{official}', [ParticipationController::class, 'destroyOfficial'])->name('participations.officials.destroy');
    });

    // ─── Dean Approvals ──────────────────────────────────
    Route::middleware('permission:approvals.view')->group(function () {
        Route::get('/approvals', [ApprovalController::class, 'index'])->name('approvals.index');
        Route::get('/approvals/export-confirmation', [ApprovalController::class, 'exportConfirmation'])->name('approvals.export-confirmation');
        Route::get('/approvals/{participation}/view', [ApprovalController::class, 'show'])->name('approvals.show');
        Route::get('/approvals/{participation}/export-pdf', [ApprovalController::class, 'exportPdf'])->name('approvals.export-pdf');
    });

    Route::middleware('permission:approvals.approve')->group(function () {
        Route::patch('/approvals/{participation}/approve', [ApprovalController::class, 'approve'])->name('approvals.approve');
        Route::post('/approvals/approve-all', [ApprovalController::class, 'approveAll'])->name('approvals.approve-all');
    });

    Route::middleware('permission:approvals.reject')->group(function () {
        Route::patch('/approvals/{participation}/reject', [ApprovalController::class, 'reject'])->name('approvals.reject');
    });

    // ─── Matches (Competition Schedule) ───────────────────
    Route::middleware('permission:matches.view')->group(function () {
        Route::get('/matches', [MatchController::class, 'index'])->name('matches.index');
        Route::get('/matches/results/export-pdf', [MatchController::class, 'exportResults'])->name('matches.export-results');
        Route::get('/matches/results', [MatchController::class, 'results'])->name('matches.results');
    });

    Route::middleware('permission:matches.create')->group(function () {
        Route::get('/matches/create', [MatchController::class, 'create'])->name('matches.create');
        Route::post('/matches', [MatchController::class, 'store'])->name('matches.store');
        Route::post('/matches/save-draw', [MatchController::class, 'saveDraw'])->name('matches.save-draw');
        Route::post('/matches/auto-generate', [MatchController::class, 'autoGenerate'])->name('matches.auto-generate');
    });

    Route::middleware('permission:matches.edit')->group(function () {
        Route::get('/matches/{match}/edit', [MatchController::class, 'edit'])->name('matches.edit');
        Route::put('/matches/{match}', [MatchController::class, 'update'])->name('matches.update');
    });

    Route::middleware('permission:matches.manage-results')->group(function () {
        Route::post('/matches/{match}/result', [MatchController::class, 'storeResult'])->name('matches.store-result');
    });

    Route::middleware('permission:matches.edit')->group(function () {
        Route::delete('/matches/{match}', [MatchController::class, 'destroy'])->name('matches.destroy');
    });

    // ─── Medal Tally ──────────────────────────────────────
    Route::middleware('permission:medals.view')->group(function () {
        Route::get('/medals', [MedalTallyController::class, 'index'])->name('medals.index');
        Route::get('/medals/export-pdf', [MedalTallyController::class, 'exportPdf'])->name('medals.export-pdf');
    });

    Route::middleware('permission:medals.manage')->group(function () {
        Route::post('/medals/recalculate', [MedalTallyController::class, 'recalculate'])->name('medals.recalculate');
    });
});

require __DIR__.'/auth.php';
