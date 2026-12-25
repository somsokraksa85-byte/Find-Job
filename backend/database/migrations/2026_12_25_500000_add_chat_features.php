<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Replies, photos and files, reactions and corrected messages; chats kept on top of the list
    public function up(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->foreignId('reply_to_id')->nullable()->constrained('messages')->nullOnDelete();
            $table->string('file_path')->nullable();
            $table->string('file_name')->nullable();
            $table->unsignedInteger('file_size')->nullable();
            // Only photos have these
            $table->unsignedInteger('file_width')->nullable();
            $table->unsignedInteger('file_height')->nullable();
            $table->json('reactions')->nullable();
            $table->timestamp('edited_at')->nullable();
        });
        Schema::table('users', function (Blueprint $table) {
            $table->json('pinned_chats')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->dropConstrainedForeignId('reply_to_id');
            $table->dropColumn(['file_path', 'file_name', 'file_size', 'file_width', 'file_height', 'reactions', 'edited_at']);
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('pinned_chats');
        });
    }
};
