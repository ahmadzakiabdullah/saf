<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Hash;

class PasswordHistory extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'password',
        'created_at',
    ];

    protected $hidden = ['password'];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }

    // ─── Relationships ───────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ─── Static helpers ──────────────────────────────────

    /**
     * Record a password in history.
     */
    public static function record(int $userId, string $hashedPassword): self
    {
        return static::create([
            'user_id' => $userId,
            'password' => $hashedPassword,
            'created_at' => now(),
        ]);
    }

    /**
     * Check if a plain-text password was previously used by the user.
     */
    public static function wasUsedBefore(int $userId, string $plainPassword, int $checkLast = 5): bool
    {
        $recent = static::where('user_id', $userId)
            ->orderByDesc('created_at')
            ->limit($checkLast)
            ->pluck('password');

        foreach ($recent as $hash) {
            if (Hash::check($plainPassword, $hash)) {
                return true;
            }
        }

        return false;
    }
}
