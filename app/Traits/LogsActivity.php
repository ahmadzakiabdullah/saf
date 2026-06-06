<?php

namespace App\Traits;

use App\Models\ActivityLog;

trait LogsActivity
{
    public static function bootLogsActivity(): void
    {
        static::created(function ($model) {
            ActivityLog::log('created', $model, [
                'new' => $model->getAttributes(),
            ]);
        });

        static::updated(function ($model) {
            $changed = $model->getChanges();
            unset($changed['updated_at']);

            if (empty($changed)) {
                return;
            }

            $old = [];
            foreach (array_keys($changed) as $key) {
                $old[$key] = $model->getOriginal($key);
            }

            ActivityLog::log('updated', $model, [
                'old' => $old,
                'new' => $changed,
            ]);
        });

        static::deleted(function ($model) {
            ActivityLog::log('deleted', $model, [
                'old' => $model->getAttributes(),
            ]);
        });
    }
}
