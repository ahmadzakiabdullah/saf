<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Sport extends Model
{
    use LogsActivity;

    protected $fillable = [
        'name',
        'icon',
        'category',
        'max_players',
        'quota_male',
        'quota_female',
        'managers',
        'description',
        'venue',
        'status',
        'phase',
    ];

    protected function casts(): array
    {
        return [
            'max_players' => 'integer',
            'quota_male' => 'integer',
            'quota_female' => 'integer',
            'managers' => 'integer',
            'phase' => 'integer',
        ];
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
              ->orWhere('description', 'like', "%{$search}%");
        });
    }

    public function scopeCategory($query, ?string $category)
    {
        if (!$category) return $query;

        return $query->where('category', $category);
    }

    // ─── Helpers ─────────────────────────────────────────

    /**
     * Generate a URL-friendly slug from name + category.
     * e.g. "Badminton" + "male" → "badminton-male"
     */
    public function getSlugAttribute(): string
    {
        return Str::slug($this->name . '-' . $this->category);
    }

    /**
     * Find a sport by its generated slug (name-category).
     */
    public function scopeBySlug($query, string $slug)
    {
        return $query->get()->first(fn (Sport $s) => $s->slug === $slug);
    }

    /**
     * Get human-readable category label.
     */
    public function getCategoryLabelAttribute(): string
    {
        return match ($this->category) {
            'male' => 'Male',
            'female' => 'Female',
            'mixed' => 'Mixed',
            default => ucfirst($this->category),
        };
    }

    /**
     * Get quota summary string.
     */
    public function getQuotaSummaryAttribute(): string
    {
        return match ($this->category) {
            'male' => $this->quota_male . 'M',
            'female' => $this->quota_female . 'F',
            'mixed' => $this->quota_male . 'M + ' . $this->quota_female . 'F',
            default => $this->max_players . ' players',
        };
    }
}
