<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Official extends Model
{
    protected $fillable = [
        'participation_id',
        'name',
        'position',
        'phone',
        'email',
        'ic_number',
        'notes',
    ];

    // ─── Relationships ───────────────────────────────────

    public function participation(): BelongsTo
    {
        return $this->belongsTo(Participation::class);
    }
}
