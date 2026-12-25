<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** Runs once online: the admin gets the ADMIN_PASSWORD of the server back and is signed out everywhere */
return new class extends Migration
{
    public function up(): void
    {
        $password = env('ADMIN_PASSWORD');
        if (!app()->isProduction() || !$password) {
            return;
        }

        $admin = DB::table('users')->where('email', 'admin@jobportal.com')->where('role', 'admin')->first();
        if (!$admin) {
            // A new database: the seeder makes the admin after this
            error_log('Admin password reset: no admin@jobportal.com found');

            return;
        }

        error_log('Admin password reset: status ' . $admin->status . ', matched before: ' . (Hash::check($password, $admin->password) ? 'yes' : 'no')
            . ", created $admin->created_at, last change $admin->updated_at");
        DB::table('users')->where('id', $admin->id)->update(['password' => Hash::make($password), 'updated_at' => now()]);
        DB::table('personal_access_tokens')
            ->where('tokenable_type', \App\Models\User::class)->where('tokenable_id', $admin->id)->delete();
    }

    public function down(): void
    {
        // The old password is not known
    }
};
