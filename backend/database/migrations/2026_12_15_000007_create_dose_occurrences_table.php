<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dose_occurrences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('medication_id')->constrained()->cascadeOnDelete();
            $table->foreignId('treatment_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('scheduled_for');
            $table->string('status')->default('scheduled');
            $table->timestamp('taken_at')->nullable();
            $table->timestamp('recorded_at')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['medication_id', 'scheduled_for']);
            $table->index(['treatment_id', 'scheduled_for']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dose_occurrences');
    }
};
