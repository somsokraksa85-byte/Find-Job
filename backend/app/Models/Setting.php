<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use HasFactory;

    protected $fillable = ['key', 'value'];

    /** Settings that are on/off, stored as "true" and "false" */
    public const FLAGS = [
        'enable_registration', 'allow_employer_registration', 'auto_approve_companies',
        'allow_reviews', 'announcement_enabled', 'maintenance_mode',
    ];

    private const DEFAULTS = [
        'site_name' => 'Orkas',
        'site_description' => '',
        'contact_email' => '',
        'contact_phone' => '',
        'address' => '',
        'facebook_url' => 'https://web.facebook.com/etectrainingcenter',
        'telegram_url' => '',
        'linkedin_url' => '',
        'instagram_url' => '',
        'announcement_enabled' => 'false',
        'announcement_text' => '',
        'announcement_link' => '',
        'jobs_per_page' => '12',
        'featured_jobs_limit' => '6',
        'enable_registration' => 'true',
        'allow_employer_registration' => 'true',
        'auto_approve_companies' => 'false',
        'allow_reviews' => 'true',
        'maintenance_mode' => 'false',
        'maintenance_message' => '',
    ];

    public static function flag(string $key, bool $default): bool
    {
        return filter_var(static::getValue($key, $default), FILTER_VALIDATE_BOOLEAN);
    }

    /** All settings with real types: numbers are numbers, flags are booleans */
    public static function publicValues(): array
    {
        $values = static::whereIn('key', array_keys(self::DEFAULTS))->pluck('value', 'key')->all() + self::DEFAULTS;
        foreach (self::FLAGS as $key) {
            $values[$key] = filter_var($values[$key], FILTER_VALIDATE_BOOLEAN);
        }
        foreach (['jobs_per_page', 'featured_jobs_limit'] as $key) {
            $values[$key] = max(1, (int) $values[$key]);
        }

        return $values;
    }

    /** Status of a company that an employer just made */
    public static function newCompanyStatus(): string
    {
        return static::flag('auto_approve_companies', false) ? 'approved' : 'pending';
    }

    public static function getValue($key, $default = null)
    {
        $setting = static::where('key', $key)->first();
        return $setting ? $setting->value : $default;
    }

    /**
     * Set a setting value
     */
    public static function setValue($key, $value)
    {
        return static::updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
    }
}
