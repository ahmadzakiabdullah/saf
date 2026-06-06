<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use App\Traits\LogsActivity;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, LogsActivity, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'role',
        'status',
        'avatar',
        'faculty_id',
        'notification_preferences',
        'two_factor_confirmed_at',
        'password_changed_at',
    ];

    // ─── Relationships ───────────────────────────────────

    /**
     * Roles assigned to this user.
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_user')->withTimestamps();
    }
    /**
     * Faculty this user belongs to.
     */
    public function faculty(): BelongsTo
    {
        return $this->belongsTo(Faculty::class);
    }
    /**
     * Login attempts for this user.
     */
    public function loginAttempts(): HasMany
    {
        return $this->hasMany(LoginAttempt::class);
    }

    /**
     * Password history for this user.
     */
    public function passwordHistories(): HasMany
    {
        return $this->hasMany(PasswordHistory::class);
    }

    // ─── Role helpers ────────────────────────────────────

    /**
     * Check if the user is an admin (has the "admin" role).
     */
    public function isAdmin(): bool
    {
        return $this->roles->contains('name', 'admin');
    }

    /**
     * Check if user has a specific role by name.
     */
    public function hasRole(string $role): bool
    {
        return $this->roles->contains('name', $role);
    }

    /**
     * Check if user is a faculty manager.
     */
    public function isFacultyManager(): bool
    {
        return $this->hasRole('faculty-manager');
    }

    /**
     * Check if user is a faculty dean.
     */
    public function isFacultyDean(): bool
    {
        return $this->hasRole('faculty-dean');
    }

    /**
     * Check if user has a specific permission (through any of their roles).
     */
    public function hasPermission(string $permission): bool
    {
        return $this->roles->contains(fn ($role) => $role->hasPermission($permission));
    }

    /**
     * Get all permission names the user has (through roles).
     */
    public function getAllPermissions(): array
    {
        return $this->roles
            ->flatMap(fn ($role) => $role->permissions->pluck('name'))
            ->unique()
            ->values()
            ->toArray();
    }

    // ─── Status helpers ──────────────────────────────────

    /**
     * Check if the user account is active.
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Check if the user account is suspended.
     */
    public function isSuspended(): bool
    {
        return $this->status === 'suspended';
    }

    // ─── 2FA helpers ─────────────────────────────────────

    /**
     * Check if 2FA is enabled and confirmed.
     */
    public function hasTwoFactorEnabled(): bool
    {
        return !is_null($this->two_factor_secret) && !is_null($this->two_factor_confirmed_at);
    }

    /**
     * Check if password has expired based on policy.
     */
    public function isPasswordExpired(int $maxDays = 0): bool
    {
        if ($maxDays <= 0) return false;

        $changedAt = $this->password_changed_at ?? $this->created_at;
        return $changedAt->addDays($maxDays)->isPast();
    }

    // ─── Avatar helpers ──────────────────────────────────

    /**
     * Get the avatar URL.
     */
    public function getAvatarUrlAttribute(): ?string
    {
        if (!$this->avatar) {
            return null;
        }
        return Storage::url($this->avatar);
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'notification_preferences' => 'array',
            'two_factor_confirmed_at' => 'datetime',
            'password_changed_at' => 'datetime',
        ];
    }
}
