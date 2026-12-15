<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('medications', function (Blueprint $table) {
            $table->foreignId('treatment_id')->nullable()->after('patient_id')->constrained()->nullOnDelete();
            $table->json('schedule_times')->nullable()->after('schedule_time');
        });
    }

    public function down(): void
    {
        Schema::table('medications', function (Blueprint $table) {
            $table->dropConstrainedForeignId('treatment_id');
            $table->dropColumn('schedule_times');
        });
    }
};
