<?php

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dose_logs', function (Blueprint $table) {
            $table->date('scheduled_date')->nullable();
            $table->dateTime('scheduled_at')->nullable();
            $table->index(['medication_id', 'scheduled_date']);
        });

        DB::table('dose_logs')->orderBy('id')->chunkById(200, function ($logs) {
            foreach ($logs as $log) {
                if ($log->created_at !== null) {
                    DB::table('dose_logs')->where('id', $log->id)->update([
                        'scheduled_date' => Carbon::parse($log->created_at, 'UTC')
                            ->setTimezone(config('app.timezone'))->toDateString(),
                    ]);
                }
            }
        });
    }

    public function down(): void
    {
        Schema::table('dose_logs', function (Blueprint $table) {
            $table->dropIndex(['medication_id', 'scheduled_date']);
            $table->dropColumn(['scheduled_date', 'scheduled_at']);
        });
    }
};
