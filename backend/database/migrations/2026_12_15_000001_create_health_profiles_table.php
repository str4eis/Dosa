<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('health_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('type')->default('person');
            $table->string('name');
            $table->date('birth_date')->nullable();
            $table->unsignedSmallInteger('age')->nullable();
            $table->string('species')->nullable();
            $table->string('breed')->nullable();
            $table->decimal('weight', 6, 2)->nullable();
            $table->boolean('is_dependent')->default(false);
            $table->string('access_code', 9)->nullable()->unique();
            $table->string('access_pin_hash')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('health_profiles');
    }
};
