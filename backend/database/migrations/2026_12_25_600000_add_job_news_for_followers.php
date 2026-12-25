<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The page a notification opens, for example /jobs/12
        Schema::table('notifications', fn (Blueprint $table) => $table->string('link')->nullable());
        // When the followers of the company heard about the job, so they hear it only once
        Schema::table('jobs', fn (Blueprint $table) => $table->timestamp('announced_at')->nullable());
        // Jobs that were already online are not news
        DB::table('jobs')->where('status', '!=', 'draft')->update(['announced_at' => now()]);
    }

    public function down(): void
    {
        Schema::table('notifications', fn (Blueprint $table) => $table->dropColumn('link'));
        Schema::table('jobs', fn (Blueprint $table) => $table->dropColumn('announced_at'));
    }
};
