<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Runs once, so an article that the admin changes or deletes stays that way */
return new class extends Migration
{
    public function up(): void
    {
        foreach (require database_path('data/first_articles.php') as $index => $article) {
            $time = now()->subMinutes($index);
            DB::table('articles')->insert($article + [
                'status' => 'published',
                'published_at' => $time,
                'created_at' => $time,
                'updated_at' => $time,
            ]);
        }
    }

    public function down(): void
    {
        // The articles go away together with their table
    }
};
