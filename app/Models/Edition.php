<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Edition extends Model
{
    use LogsActivity;

    protected $fillable = [
        'name',
        'year',
        'theme',
        'logo',
        'start_date',
        'end_date',
        'registration_start',
        'registration_end',
        'status',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
            'registration_start' => 'date',
            'registration_end' => 'date',
        ];
    }

    // ─── Accessors ───────────────────────────────────────

    /**
     * Get the logo URL.
     */
    public function getLogoUrlAttribute(): ?string
    {
        if (!$this->logo) {
            return null;
        }

        return Storage::url($this->logo);
    }

    /**
     * Get human-readable status label.
     */
    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'upcoming' => 'Upcoming',
            'active' => 'Active',
            'completed' => 'Completed',
            default => ucfirst($this->status),
        };
    }

    /**
     * Check if registration is open.
     */
    public function getIsRegistrationOpenAttribute(): bool
    {
        if (!$this->registration_start || !$this->registration_end) {
            return false;
        }

        $now = now()->startOfDay();
        return $now->between($this->registration_start, $this->registration_end);
    }

    // ─── Scopes ──────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeSearch($query, ?string $search)
    {
        if (!$search) return $query;

        return $query->where(function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
              ->orWhere('year', 'like', "%{$search}%")
              ->orWhere('theme', 'like', "%{$search}%");
        });
    }

    // ─── Helpers ─────────────────────────────────────────

    /**
     * Get the currently active edition.
     */
    public static function current(): ?self
    {
        return static::where('status', 'active')->latest('year')->first();
    }
}
