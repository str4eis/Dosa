<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dose_logs', function (Blueprint $table) {
            $table->timestamp('taken_at')->nullable()->change();
        });
    }

    public function down(): void
    {
        if (DB::table('dose_logs')->whereNull('taken_at')->exists()) {
            throw new RuntimeException('Não é possível exigir taken_at enquanto houver registros sem horário.');
        }

        Schema::table('dose_logs', function (Blueprint $table) {
            $table->timestamp('taken_at')->nullable(false)->change();
        });
    }
};
