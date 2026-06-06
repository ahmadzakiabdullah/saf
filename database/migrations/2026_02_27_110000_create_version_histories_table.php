<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('version_histories', function (Blueprint $table) {
            $table->id();
            $table->string('version');          // e.g. "1.0.0"
            $table->string('previous_version')->nullable(); // e.g. "0.9.0"
            $table->string('type');             // major, minor, patch
            $table->string('channel')->default('stable');
            $table->text('notes')->nullable();  // release notes / description
            $table->string('author')->nullable();
            $table->timestamp('released_at');
            $table->timestamps();
        });

        // Seed initial version
        DB::table('version_histories')->insert([
            'version' => '1.0.0',
            'previous_version' => null,
            'type' => 'major',
            'channel' => 'stable',
            'notes' => 'Initial release — Dashboard, Users management, Activity Logs, Settings (General, Themes, Version).',
            'author' => 'System',
            'released_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('version_histories');
    }
};
