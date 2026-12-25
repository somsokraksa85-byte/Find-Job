<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // A resume can be created without an uploaded file
    public function up(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->string('file')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->string('file')->nullable(false)->change();
        });
    }
};
