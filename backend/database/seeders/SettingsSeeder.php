<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'site_name', 'value' => 'Orkas'],
            ['key' => 'site_description', 'value' => 'ស្វែងរកការងារ ដាក់ពាក្យ និងផ្ញើសារទៅនិយោជកដោយផ្ទាល់ នៅកន្លែងតែមួយ។'],
            ['key' => 'contact_email', 'value' => 'eteccenter@gmail.com'],
            ['key' => 'contact_phone', 'value' => '+855 (85) 217-721'],
            ['key' => 'address', 'value' => 'រាជធានីភ្នំពេញ, កម្ពុជា'],
            ['key' => 'jobs_per_page', 'value' => '12'],
            ['key' => 'featured_jobs_limit', 'value' => '6'],
            ['key' => 'enable_registration', 'value' => 'true'],
            ['key' => 'maintenance_mode', 'value' => 'false'],
        ];

        foreach ($settings as $setting) {
            // Never overwrite what an admin already saved
            DB::table('settings')->insertOrIgnore($setting + ['created_at' => now(), 'updated_at' => now()]);
        }
    }
}
