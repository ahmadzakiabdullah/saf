<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class GameMatch extends Model
{
    use LogsActivity;

    protected $table = 'matches';

    protected $fillable = [
        'edition_id',
        'sport_id',
        'format',
        'round',
        'group_name',
        'match_number',
        'faculty_a_id',
        'faculty_b_id',
        'match_date',
        'match_time',
        'venue',
        'court',
        'status',
        'referee',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'match_date' => 'date',
            'match_number' => 'integer',
        ];
    }

    // ─── Relationships ───────────────────────────────────

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }

    public function sport(): BelongsTo
    {
        return $this->belongsTo(Sport::class);
    }

    public function facultyA(): BelongsTo
    {
        return $this->belongsTo(Faculty::class, 'faculty_a_id');
    }

    public function facultyB(): BelongsTo
    {
        return $this->belongsTo(Faculty::class, 'faculty_b_id');
    }

    public function result(): HasOne
    {
        return $this->hasOne(MatchResult::class, 'match_id');
    }

    // ─── Scopes ──────────────────────────────────────────

    public function scopeForEdition($query, int $editionId)
    {
        return $query->where('edition_id', $editionId);
    }

    public function scopeForSport($query, int $sportId)
    {
        return $query->where('sport_id', $sportId);
    }

    public function scopeForRound($query, string $round)
    {
        return $query->where('round', $round);
    }

    public function scopeForGroup($query, string $groupName)
    {
        return $query->where('group_name', $groupName);
    }

    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeSearch($query, ?string $search)
    {
        if (!$search) return $query;

        return $query->where(function ($q) use ($search) {
            $q->where('venue', 'like', "%{$search}%")
              ->orWhere('court', 'like', "%{$search}%")
              ->orWhere('referee', 'like', "%{$search}%")
              ->orWhere('notes', 'like', "%{$search}%")
              ->orWhereHas('facultyA', fn ($fq) => $fq->where('name', 'like', "%{$search}%")->orWhere('short_name', 'like', "%{$search}%"))
              ->orWhereHas('facultyB', fn ($fq) => $fq->where('name', 'like', "%{$search}%")->orWhere('short_name', 'like', "%{$search}%"));
        });
    }

    // ─── Accessors ───────────────────────────────────────

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'scheduled' => 'Scheduled',
            'live' => 'Live',
            'completed' => 'Completed',
            'postponed' => 'Postponed',
            'cancelled' => 'Cancelled',
            default => ucfirst($this->status),
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            'scheduled' => 'blue',
            'live' => 'green',
            'completed' => 'gray',
            'postponed' => 'yellow',
            'cancelled' => 'red',
            default => 'gray',
        };
    }

    public function getRoundLabelAttribute(): string
    {
        return match ($this->round) {
            'group' => 'Group Stage',
            'semi_final' => 'Semi Final',
            'final' => 'Final',
            'third_place' => '3rd Place',
            default => ucfirst(str_replace('_', ' ', $this->round)),
        };
    }

    public function getFormatLabelAttribute(): string
    {
        return match ($this->format) {
            'single_group' => 'Single Group League',
            'two_group' => 'Two Group + Knockout',
            default => ucfirst(str_replace('_', ' ', $this->format)),
        };
    }

    /**
     * Get match title e.g. "FTMK vs FKE"
     */
    public function getTitleAttribute(): string
    {
        $a = $this->facultyA?->short_name ?? 'TBD';
        $b = $this->facultyB?->short_name ?? 'TBD';

        return "{$a} vs {$b}";
    }

    // ─── Helpers ─────────────────────────────────────────

    /**
     * Check if match has a recorded result.
     */
    public function hasResult(): bool
    {
        return $this->result()->exists();
    }

    /**
     * Points awarded based on SAF rules.
     * Win=3, Draw=1, Loss=0
     */
    public static function pointsForResult(string $outcome): int
    {
        return match ($outcome) {
            'win' => 3,
            'draw' => 1,
            'loss' => 0,
            default => 0,
        };
    }
}
