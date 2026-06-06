<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Participation extends Model
{
    use LogsActivity;

    protected $fillable = [
        'faculty_id',
        'edition_id',
        'sport_id',
        'slug',
        'status',
        'group_name',
        'draw_position',
        'remarks',
        'submitted_by',
        'approved_by',
        'submitted_at',
        'approved_at',
        'rejected_at',
    ];

    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
            'approved_at' => 'datetime',
            'rejected_at' => 'datetime',
        ];
    }

    // ─── Route Model Binding ──────────────────────────────

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function resolveRouteBinding($value, $field = null)
    {
        $field = $field ?: $this->getRouteKeyName();
        $query = $this->where($field, $value);

        $user = auth()->user();
        if ($user && $user->faculty_id) {
            $query->where('faculty_id', $user->faculty_id);
        }

        return $query->firstOrFail();
    }

    // ─── Boot ────────────────────────────────────────────

    protected static function booted(): void
    {
        static::creating(function (Participation $participation) {
            if (empty($participation->slug)) {
                $sport = Sport::find($participation->sport_id);
                if ($sport) {
                    $participation->slug = Str::slug($sport->name . '-' . $sport->category);
                }
            }
        });
    }

    // ─── Relationships ───────────────────────────────────

    public function faculty(): BelongsTo
    {
        return $this->belongsTo(Faculty::class);
    }

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }

    public function sport(): BelongsTo
    {
        return $this->belongsTo(Sport::class);
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function athletes(): HasMany
    {
        return $this->hasMany(Athlete::class);
    }

    public function officials(): HasMany
    {
        return $this->hasMany(Official::class);
    }

    // ─── Scopes ──────────────────────────────────────────

    public function scopeForFaculty($query, int $facultyId)
    {
        return $query->where('faculty_id', $facultyId);
    }

    public function scopeForEdition($query, int $editionId)
    {
        return $query->where('edition_id', $editionId);
    }

    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopePendingApproval($query)
    {
        return $query->where('status', 'submitted');
    }

    // ─── Helpers ─────────────────────────────────────────

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'draft' => 'Draft',
            'submitted' => 'Pending Approval',
            'approved' => 'Approved',
            'rejected' => 'Rejected',
            default => ucfirst($this->status),
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            'draft' => 'gray',
            'submitted' => 'yellow',
            'approved' => 'green',
            'rejected' => 'red',
            default => 'gray',
        };
    }

    /**
     * Count of registered athletes.
     */
    public function getAthletesCountAttribute(): int
    {
        return $this->athletes()->where('status', '!=', 'withdrawn')->count();
    }

    /**
     * Count of registered officials.
     */
    public function getOfficialsCountAttribute(): int
    {
        return $this->officials()->count();
    }

    /**
     * Check if registration is complete (met quotas).
     */
    public function isRegistrationComplete(): bool
    {
        if ($this->status !== 'approved') return false;

        $sport = $this->sport;
        $maleCount = $this->athletes()->where('gender', 'male')->where('status', '!=', 'withdrawn')->count();
        $femaleCount = $this->athletes()->where('gender', 'female')->where('status', '!=', 'withdrawn')->count();
        $officialCount = $this->officials()->count();

        $maleOk = $sport->quota_male === 0 || $maleCount >= $sport->quota_male;
        $femaleOk = $sport->quota_female === 0 || $femaleCount >= $sport->quota_female;
        $officialOk = $officialCount >= $sport->managers;

        return $maleOk && $femaleOk && $officialOk;
    }
}
