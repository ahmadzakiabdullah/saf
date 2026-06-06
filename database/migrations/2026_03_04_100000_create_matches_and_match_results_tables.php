<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ─── Matches: scheduled games between faculties ───
        Schema::create('matches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('edition_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sport_id')->constrained()->cascadeOnDelete();

            // Competition structure
            $table->enum('format', ['single_group', 'two_group'])->default('single_group');
            $table->enum('round', ['group', 'semi_final', 'final', 'third_place'])->default('group');
            $table->string('group_name')->nullable(); // A, B, X, Y
            $table->unsignedInteger('match_number')->nullable();

            // Competing faculties
            $table->foreignId('faculty_a_id')->nullable()->constrained('faculties')->nullOnDelete();
            $table->foreignId('faculty_b_id')->nullable()->constrained('faculties')->nullOnDelete();

            // Schedule
            $table->date('match_date')->nullable();
            $table->time('match_time')->nullable();
            $table->string('venue')->nullable();
            $table->string('court')->nullable();

            // Status
            $table->enum('status', ['scheduled', 'live', 'completed', 'postponed', 'cancelled'])->default('scheduled');

            // Extra info
            $table->string('referee')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            // Indexes for common queries
            $table->index(['edition_id', 'sport_id', 'round']);
            $table->index(['edition_id', 'sport_id', 'group_name']);
        });

        // ─── Match Results: scores recorded after match completion ───
        Schema::create('match_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('match_id')->constrained()->cascadeOnDelete();

            // Scores
            $table->unsignedInteger('faculty_a_score')->default(0);
            $table->unsignedInteger('faculty_b_score')->default(0);

            // Outcome
            $table->foreignId('winner_faculty_id')->nullable()->constrained('faculties')->nullOnDelete();
            $table->boolean('is_draw')->default(false);

            // Extra data for sport-specific scoring (sets, penalties, etc.)
            $table->json('extra_data')->nullable();

            // Who recorded it
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique('match_id'); // One result per match
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_results');
        Schema::dropIfExists('matches');
    }
};
