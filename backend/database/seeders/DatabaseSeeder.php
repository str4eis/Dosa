<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('O seeder de demonstração só pode ser executado em ambiente local ou de testes.');
        }

        $caregiver = User::firstOrCreate(
            ['email' => 'cuidador@dosa.com'],
            ['name' => 'Cuidador de demonstração', 'password' => 'senha123'],
        );

        $antonio = $caregiver->patients()->firstOrCreate(
            ['name' => 'Seu Antônio'],
            ['age' => 82],
        );
        $helena = $caregiver->patients()->firstOrCreate(
            ['name' => 'Dona Helena'],
            ['age' => 76],
        );

        $antonio->forceFill([
            'access_code' => 'DOSA-ANT01',
            'access_pin_hash' => Hash::make('123456'),
        ])->save();
        $helena->forceFill([
            'access_code' => 'DOSA-HEL01',
            'access_pin_hash' => Hash::make('123456'),
        ])->save();

        $ownerProfile = $caregiver->healthProfiles()->firstOrCreate(
            ['legacy_patient_id' => $antonio->id],
            ['name' => 'Seu Antônio', 'type' => 'person', 'age' => 82, 'is_dependent' => true],
        );
        $caregiver->healthProfiles()->firstOrCreate(
            ['legacy_patient_id' => $helena->id],
            ['name' => 'Dona Helena', 'type' => 'person', 'age' => 76, 'is_dependent' => true],
        );

        $antonio->medications()->firstOrCreate(
            ['name' => 'Losartana Potássica', 'schedule_time' => '08:00'],
            ['dosage' => '50mg', 'instructions' => 'Tomar logo após o café da manhã'],
        );
        $antonio->medications()->firstOrCreate(
            ['name' => 'Omeprazol', 'schedule_time' => '14:00'],
            ['dosage' => '20mg', 'instructions' => 'Seguir orientação médica'],
        );
        $helena->medications()->firstOrCreate(
            ['name' => 'Metformina', 'schedule_time' => '08:30'],
            ['dosage' => '500mg', 'instructions' => 'Tomar junto ao café da manhã'],
        );
    }
}
