<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('participations', function (Blueprint $table) {
            $table->string('slug')->nullable()->after('sport_id');
        });

        // Generate slugs for existing participations
        $participations = DB::table('participations')
            ->join('sports', 'participations.sport_id', '=', 'sports.id')
            ->select('participations.id', 'sports.name as sport_name', 'sports.category')
            ->get();

        foreach ($participations as $p) {
            DB::table('participations')
                ->where('id', $p->id)
                ->update(['slug' => Str::slug($p->sport_name . '-' . $p->category)]);
        }

        Schema::table('participations', function (Blueprint $table) {
            $table->string('slug')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('participations', function (Blueprint $table) {
            $table->dropColumn('slug');
        });
    }
};
