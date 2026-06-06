<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('participations', function (Blueprint $table) {
            $table->string('group_name', 10)->nullable()->after('status');   // A, B, or null (single group)
            $table->unsignedSmallInteger('draw_position')->nullable()->after('group_name'); // 1, 2, 3...

            $table->index(['edition_id', 'sport_id', 'group_name']);
        });
    }

    public function down(): void
    {
        Schema::table('participations', function (Blueprint $table) {
            $table->dropIndex(['edition_id', 'sport_id', 'group_name']);
            $table->dropColumn(['group_name', 'draw_position']);
        });
    }
};
