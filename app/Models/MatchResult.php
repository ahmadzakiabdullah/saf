<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MatchResult extends Model
{
    use LogsActivity;

    protected $fillable = [
        'match_id',
        'faculty_a_score',
        'faculty_b_score',
        'winner_faculty_id',
        'is_draw',
        'extra_data',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'faculty_a_score' => 'integer',
            'faculty_b_score' => 'integer',
            'is_draw' => 'boolean',
            'extra_data' => 'array',
        ];
    }

    // ─── Relationships ───────────────────────────────────

    public function match(): BelongsTo
    {
        return $this->belongsTo(GameMatch::class, 'match_id');
    }

    public function winner(): BelongsTo
    {
        return $this->belongsTo(Faculty::class, 'winner_faculty_id');
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    // ─── Helpers ─────────────────────────────────────────

    /**
     * Get the score display string e.g. "3 - 1"
     */
    public function getScoreDisplayAttribute(): string
    {
        return "{$this->faculty_a_score} - {$this->faculty_b_score}";
    }

    /**
     * Get outcome for a given faculty.
     * Returns 'win', 'draw', or 'loss'.
     */
    public function outcomeFor(int $facultyId): string
    {
        if ($this->is_draw) return 'draw';
        if ($this->winner_faculty_id === $facultyId) return 'win';
        return 'loss';
    }

    /**
     * Get points awarded to a given faculty based on SAF rules.
     */
    public function pointsFor(int $facultyId): int
    {
        return GameMatch::pointsForResult($this->outcomeFor($facultyId));
    }
}
