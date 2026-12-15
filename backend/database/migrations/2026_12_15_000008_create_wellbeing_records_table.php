<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wellbeing_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('health_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('recorded_by')->constrained('users')->cascadeOnDelete();
            $table->date('recorded_for');
            $table->unsignedTinyInteger('mood');
            $table->text('note')->nullable();
            $table->timestamps();
            $table->unique(['health_profile_id', 'recorded_for']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wellbeing_records');
    }
};
