<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ─── Participations: faculty interest in a sport for an edition ───
        Schema::create('participations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('faculty_id')->constrained()->cascadeOnDelete();
            $table->foreignId('edition_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sport_id')->constrained()->cascadeOnDelete();
            $table->enum('status', ['draft', 'submitted', 'approved', 'rejected'])->default('draft');
            $table->text('remarks')->nullable(); // dean's remarks on approval/rejection
            $table->foreignId('submitted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('rejected_at')->nullable();
            $table->timestamps();

            $table->unique(['faculty_id', 'edition_id', 'sport_id']); // one entry per faculty-edition-sport
        });

        // ─── Athletes registered under a participation ───
        Schema::create('athletes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('participation_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('matric_no')->nullable();
            $table->enum('gender', ['male', 'female']);
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('ic_number')->nullable();
            $table->enum('status', ['active', 'reserve', 'withdrawn'])->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // ─── Officials (managers/coaches) under a participation ───
        Schema::create('officials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('participation_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('position'); // e.g. Manager, Coach, Assistant Coach
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('ic_number')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('officials');
        Schema::dropIfExists('athletes');
        Schema::dropIfExists('participations');
    }
};
