<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Drop old columns and alter category enum
        Schema::table('sports', function (Blueprint $table) {
            $table->dropColumn(['gender', 'min_players']);
        });

        // 2. Change category enum from team/individual to male/female/mixed
        //    and add quota columns
        Schema::table('sports', function (Blueprint $table) {
            $table->string('category', 10)->default('mixed')->change();
            $table->unsignedSmallInteger('quota_male')->default(0)->after('max_players');
            $table->unsignedSmallInteger('quota_female')->default(0)->after('quota_male');
            $table->unsignedSmallInteger('managers')->default(1)->after('quota_female');
        });
    }

    public function down(): void
    {
        Schema::table('sports', function (Blueprint $table) {
            $table->dropColumn(['quota_male', 'quota_female', 'managers']);
            $table->unsignedSmallInteger('min_players')->default(1)->after('max_players');
            $table->enum('gender', ['male', 'female', 'mixed'])->default('mixed')->after('category');
        });

        // Revert category back to enum — just change column type
        Schema::table('sports', function (Blueprint $table) {
            $table->string('category', 20)->default('team')->change();
        });
    }
};
