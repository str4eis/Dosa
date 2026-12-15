<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('care_relationships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('health_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('role')->default('companion');
            $table->string('status')->default('active');
            $table->boolean('can_read_profile')->default(true);
            $table->boolean('can_read_wellbeing')->default(false);
            $table->boolean('can_manage_treatments')->default(false);
            $table->boolean('can_administer_doses')->default(false);
            $table->boolean('can_manage_relationships')->default(false);
            $table->timestamp('accepted_at')->nullable();
            $table->timestamps();
            $table->unique(['health_profile_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('care_relationships');
    }
};
