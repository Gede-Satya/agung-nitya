<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class SiteSetting extends Model
{
    public const CACHE_KEY = 'cms_site_settings';

    protected $fillable = [
        'key',
        'group',
        'label',
        'type',
        'value',
    ];

    public static function allMap(): array
    {
        if (! Schema::hasTable('site_settings')) {
            return [];
        }

        return Cache::remember(self::CACHE_KEY, 300, function () {
            return static::query()->pluck('value', 'key')->toArray();
        });
    }

    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
