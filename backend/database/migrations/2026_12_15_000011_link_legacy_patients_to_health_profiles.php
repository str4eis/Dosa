<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('health_profiles', function (Blueprint $table) {
            $table->foreignId('legacy_patient_id')->nullable()->unique()->after('owner_user_id')->constrained('patients')->nullOnDelete();
        });

        DB::table('patients')->orderBy('id')->each(function (object $patient): void {
            DB::table('health_profiles')->updateOrInsert(
                ['legacy_patient_id' => $patient->id],
                [
                    'owner_user_id' => $patient->user_id, 'type' => 'person', 'name' => $patient->name,
                    'age' => $patient->age, 'is_dependent' => true,
                    'created_at' => $patient->created_at, 'updated_at' => $patient->updated_at,
                ],
            );
        });
    }

    public function down(): void
    {
        Schema::table('health_profiles', function (Blueprint $table) {
            $table->dropConstrainedForeignId('legacy_patient_id');
        });
    }
};
