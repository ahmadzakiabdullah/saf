<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VersionHistory extends Model
{
    protected $fillable = [
        'version',
        'previous_version',
        'type',
        'channel',
        'notes',
        'author',
        'released_at',
    ];

    protected $casts = [
        'released_at' => 'datetime',
    ];

    /**
     * Scope to order by newest first.
     */
    public function scopeLatestFirst($query)
    {
        return $query->orderByDesc('released_at');
    }

    /**
     * Get badge color for the type.
     */
    public function getTypeBadgeAttribute(): string
    {
        return match ($this->type) {
            'major' => 'red',
            'minor' => 'blue',
            'patch' => 'green',
            default => 'gray',
        };
    }
}
