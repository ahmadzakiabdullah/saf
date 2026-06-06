<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MedalTally extends Model
{
    use LogsActivity;

    protected $fillable = [
        'edition_id',
        'faculty_id',
        'gold',
        'silver',
        'bronze',
        'total_points',
    ];

    protected function casts(): array
    {
        return [
            'gold' => 'integer',
            'silver' => 'integer',
            'bronze' => 'integer',
            'total_points' => 'integer',
        ];
    }

    // ─── Relationships ───────────────────────────────────

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }

    public function faculty(): BelongsTo
    {
        return $this->belongsTo(Faculty::class);
    }

    // ─── Scopes ──────────────────────────────────────────

    public function scopeForEdition($query, int $editionId)
    {
        return $query->where('edition_id', $editionId);
    }

    // ─── Helpers ─────────────────────────────────────────

    public function getTotalMedalsAttribute(): int
    {
        return $this->gold + $this->silver + $this->bronze;
    }

    /**
     * Recalculate total_points from medal counts using configurable point values.
     */
    public function recalculatePoints(): void
    {
        $goldPts = (int) Setting::get('medal_gold_points', 3);
        $silverPts = (int) Setting::get('medal_silver_points', 2);
        $bronzePts = (int) Setting::get('medal_bronze_points', 1);

        $this->total_points = ($this->gold * $goldPts) + ($this->silver * $silverPts) + ($this->bronze * $bronzePts);
    }
}
