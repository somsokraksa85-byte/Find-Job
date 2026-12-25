<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // The kinds of notification this person switched off, for example ["review"]
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->json('muted_notifications')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('muted_notifications');
        });
    }
};
