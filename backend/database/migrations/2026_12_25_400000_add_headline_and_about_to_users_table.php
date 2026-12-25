<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // What job seekers write about themselves. Companies they apply to can read it.
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('headline', 120)->nullable();
            $table->text('about')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['headline', 'about']);
        });
    }
};
