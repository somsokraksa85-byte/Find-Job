<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        // Online, the password is chosen by the owner and never the sample one
        $password = env('ADMIN_PASSWORD');
        if (!$password && app()->isProduction()) {
            throw new \RuntimeException('Set ADMIN_PASSWORD before the first start.');
        }

        // Use updateOrInsert to avoid duplicate errors
        DB::table('users')->updateOrInsert(
            ['email' => 'admin@jobportal.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make($password ?: 'password123'),
                'role' => 'admin',
                'status' => 'active',
                'email_verified_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }
}
