<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('treatment_permissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('treatment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->boolean('can_read')->default(true);
            $table->boolean('can_administer')->default(false);
            $table->boolean('can_write')->default(false);
            $table->timestamps();
            $table->unique(['treatment_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('treatment_permissions');
    }
};
