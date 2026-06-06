<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Athlete extends Model
{
    protected $fillable = [
        'participation_id',
        'name',
        'matric_no',
        'gender',
        'phone',
        'email',
        'ic_number',
        'status',
        'notes',
    ];

    // ─── Relationships ───────────────────────────────────

    public function participation(): BelongsTo
    {
        return $this->belongsTo(Participation::class);
    }

    // ─── Helpers ─────────────────────────────────────────

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'active' => 'Active',
            'reserve' => 'Reserve',
            'withdrawn' => 'Withdrawn',
            default => ucfirst($this->status),
        };
    }
}
