<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->string('access_code')->nullable()->unique()->after('phone');
            $table->string('access_pin_hash')->nullable()->after('access_code');
        });
    }

    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->dropUnique(['access_code']);
            $table->dropColumn(['access_code', 'access_pin_hash']);
        });
    }
};
