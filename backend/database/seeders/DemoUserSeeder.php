<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Employer and seeker logins for local development only.
 * Run with: php artisan db:seed --class=DemoUserSeeder
 */
class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        if (!app()->isLocal()) {
            return;
        }

        $employer = User::firstOrCreate(['email' => 'employer@jobportal.com'], [
            'name' => 'Demo Employer',
            'password' => 'password123',
            'role' => 'employer',
            'status' => 'active',
        ]);
        $employer->company()->firstOrCreate([], ['name' => 'Demo Company', 'status' => 'approved']);

        User::firstOrCreate(['email' => 'seeker@jobportal.com'], [
            'name' => 'Demo Seeker',
            'password' => 'password123',
            'role' => 'seeker',
            'status' => 'active',
        ]);
    }
}
