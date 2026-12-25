<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Private to the company: its own note about the applicant, and a star for favourites
    public function up(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->text('employer_note')->nullable();
            $table->boolean('starred')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->dropColumn(['employer_note', 'starred']);
        });
    }
};
