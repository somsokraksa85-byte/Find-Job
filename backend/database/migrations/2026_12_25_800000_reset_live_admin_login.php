<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** Runs once online: the first admin gets admin@jobportal.com and the ADMIN_PASSWORD of the server back, whatever the email is now */
return new class extends Migration
{
    public function up(): void
    {
        $password = env('ADMIN_PASSWORD');
        if (!app()->isProduction() || !$password) {
            return;
        }

        $email = 'admin@jobportal.com';
        $admin = DB::table('users')->where('role', 'admin')->orderBy('id')->first();
        if (!$admin) {
            // A new database: the seeder makes the admin after this
            error_log('Admin login reset: no admin account found');

            return;
        }

        // Emails are unique: if somebody else has this one, the admin keeps the current email
        $taken = DB::table('users')->where('email', $email)->where('id', '!=', $admin->id)->exists();
        DB::table('users')->where('id', $admin->id)->update([
            'email' => $taken ? $admin->email : $email,
            'password' => Hash::make($password),
            'status' => 'active',
            'updated_at' => now(),
        ]);
        DB::table('personal_access_tokens')
            ->where('tokenable_type', \App\Models\User::class)->where('tokenable_id', $admin->id)->delete();

        $now = DB::table('users')->find($admin->id);
        error_log('Admin login reset: email ' . ($now->email === $email ? 'ok' : 'taken by another account')
            . ', password ' . (Hash::check($password, $now->password) ? 'ok' : 'WRONG')
            . ', admins in total ' . DB::table('users')->where('role', 'admin')->count());
    }

    public function down(): void
    {
        // The old login is not known
    }
};
