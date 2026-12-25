<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    // Settings were not used before. Replace the sample values, keep anything an admin changed.
    private const VALUES = [
        'site_name' => ['JobPortal', 'Orkas'],
        'site_description' => ['Find your dream job today', 'ស្វែងរកការងារ ដាក់ពាក្យ និងផ្ញើសារទៅនិយោជកដោយផ្ទាល់ នៅកន្លែងតែមួយ។'],
        'contact_email' => ['contact@jobportal.com', 'eteccenter@gmail.com'],
        'contact_phone' => ['+1-234-567-8900', '+855 (85) 217-721'],
        'address' => ['123 Main Street, City, Country', 'រាជធានីភ្នំពេញ, កម្ពុជា'],
    ];

    public function up(): void
    {
        foreach (self::VALUES as $key => [$old, $new]) {
            DB::table('settings')->where('key', $key)->where('value', $old)->update(['value' => $new]);
        }
    }

    public function down(): void
    {
        foreach (self::VALUES as $key => [$old, $new]) {
            DB::table('settings')->where('key', $key)->where('value', $new)->update(['value' => $old]);
        }
    }
};
