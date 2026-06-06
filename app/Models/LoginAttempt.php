<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LoginAttempt extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'login',
        'ip_address',
        'user_agent',
        'successful',
        'user_id',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'successful' => 'boolean',
            'created_at' => 'datetime',
        ];
    }

    // ─── Relationships ───────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ─── Scopes ──────────────────────────────────────────

    public function scopeSuccessful($query)
    {
        return $query->where('successful', true);
    }

    public function scopeFailed($query)
    {
        return $query->where('successful', false);
    }

    public function scopeRecent($query, int $minutes = 15)
    {
        return $query->where('created_at', '>=', now()->subMinutes($minutes));
    }

    public function scopeForLogin($query, string $login)
    {
        return $query->where('login', $login);
    }

    public function scopeForIp($query, string $ip)
    {
        return $query->where('ip_address', $ip);
    }

    // ─── Static helpers ──────────────────────────────────

    /**
     * Log a login attempt.
     */
    public static function log(string $login, string $ip, ?string $userAgent, bool $successful, ?int $userId = null): self
    {
        return static::create([
            'login' => $login,
            'ip_address' => $ip,
            'user_agent' => $userAgent,
            'successful' => $successful,
            'user_id' => $userId,
            'created_at' => now(),
        ]);
    }

    /**
     * Count recent failed attempts for a login/IP combo.
     */
    public static function recentFailedCount(string $login, string $ip, int $minutes = 15): int
    {
        return static::forLogin($login)
            ->forIp($ip)
            ->failed()
            ->recent($minutes)
            ->count();
    }

    /**
     * Cleanup old attempts (older than X days).
     */
    public static function cleanup(int $days = 30): int
    {
        return static::where('created_at', '<', now()->subDays($days))->delete();
    }
}
