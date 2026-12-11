<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use RuntimeException;
use Tests\TestCase;

class DosaApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_login_and_token_logout(): void
    {
        $registration = $this->postJson('/api/register', [
            'name' => 'Cuidadora',
            'email' => 'caregiver@example.test',
            'password' => 'password123',
        ])->assertCreated()
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token'])
            ->assertJsonMissingPath('user.password');

        $token = $registration->json('token');
        $this->getJson('/api/patients', ['Authorization' => "Bearer $token"])->assertOk();
        $this->postJson('/api/logout', [], ['Authorization' => "Bearer $token"])->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->postJson('/api/login', [
            'email' => 'caregiver@example.test',
            'password' => 'incorrect',
        ])->assertUnauthorized();
        $this->postJson('/api/login', [
            'email' => 'caregiver@example.test',
            'password' => 'password123',
        ])->assertOk()->assertJsonStructure(['user', 'token']);
        $this->postJson('/api/register', [
            'name' => 'Duplicada',
            'email' => 'caregiver@example.test',
            'password' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_anonymous_requests_cannot_access_api_resources(): void
    {
        $this->getJson('/api/patients')->assertUnauthorized();
        $this->getJson('/api/patients/1')->assertUnauthorized();
        $this->postJson('/api/patients', [])->assertUnauthorized();
        $this->getJson('/api/medications')->assertUnauthorized();
        $this->patchJson('/api/medications/1/confirm')->assertUnauthorized();
        $this->patchJson('/api/medications/1/postpone')->assertUnauthorized();
        $this->postJson('/api/logout')->assertUnauthorized();
    }

    public function test_logout_revokes_only_the_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('first')->plainTextToken;
        $secondToken = $user->createToken('second');

        $this->postJson('/api/logout', [], ['Authorization' => "Bearer $token"])->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 1);
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $secondToken->accessToken->id]);
    }

    public function test_caregivers_are_scoped_to_their_own_patients_and_medications(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $patient = $owner->patients()->create(['name' => 'Paciente próprio']);
        $foreignPatient = $other->patients()->create(['name' => 'Paciente alheio']);
        $medication = $patient->medications()->create([
            'name' => 'Medicamento próprio', 'dosage' => '10mg', 'schedule_time' => '08:00',
        ]);
        $foreignMedication = $foreignPatient->medications()->create([
            'name' => 'Medicamento alheio', 'dosage' => '20mg', 'schedule_time' => '09:00',
        ]);

        Sanctum::actingAs($owner);
        $this->getJson('/api/patients')->assertOk()->assertJsonCount(1)
            ->assertJsonFragment(['name' => 'Paciente próprio']);
        $this->getJson('/api/medications')->assertOk()->assertJsonCount(1)
            ->assertJsonFragment(['name' => 'Medicamento próprio']);

        $this->getJson("/api/patients/{$foreignPatient->id}")->assertNotFound();
        $this->patchJson("/api/patients/{$foreignPatient->id}", ['name' => 'Alterado'])->assertNotFound();
        $this->deleteJson("/api/patients/{$foreignPatient->id}")->assertNotFound();
        $this->getJson("/api/medications/{$foreignMedication->id}")->assertNotFound();
        $this->patchJson("/api/medications/{$foreignMedication->id}", ['name' => 'Alterado'])->assertNotFound();
        $this->deleteJson("/api/medications/{$foreignMedication->id}")->assertNotFound();
        $this->patchJson("/api/medications/{$foreignMedication->id}/confirm")->assertNotFound();
        $this->patchJson("/api/medications/{$foreignMedication->id}/postpone")->assertNotFound();
        $this->getJson('/api/patients/not-a-number')->assertNotFound();

        $this->postJson('/api/medications', [
            'patient_id' => $foreignPatient->id,
            'name' => 'Invasão', 'dosage' => '1mg', 'schedule_time' => '10:00',
        ])->assertNotFound();
        $this->assertDatabaseHas('medications', ['id' => $medication->id, 'name' => 'Medicamento próprio']);
        $this->assertDatabaseHas('medications', ['id' => $foreignMedication->id, 'status' => 'pending']);
        $this->assertDatabaseCount('dose_logs', 0);
    }

    public function test_patient_and_medication_crud_validate_and_preserve_ownership(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/patients', ['name' => '', 'age' => -1])
            ->assertUnprocessable()->assertJsonValidationErrors(['name', 'age']);
        $this->postJson('/api/patients', ['name' => 'Paciente', 'user_id' => 999])
            ->assertUnprocessable()->assertJsonValidationErrors(['user_id']);
        $patientId = $this->postJson('/api/patients', [
            'name' => 'Paciente', 'age' => 82, 'phone' => '11999999999',
        ])->assertCreated()->assertJsonPath('user_id', $user->id)->json('id');
        $this->patchJson("/api/patients/$patientId", ['age' => 83])
            ->assertOk()->assertJsonPath('age', 83);

        $this->postJson('/api/medications', [
            'patient_id' => $patientId, 'name' => 'Remédio', 'dosage' => '5mg', 'schedule_time' => '25:30',
        ])->assertUnprocessable()->assertJsonValidationErrors(['schedule_time']);
        $this->postJson('/api/medications', [
            'patient_id' => $patientId, 'name' => 'Remédio', 'dosage' => '5mg', 'schedule_time' => '08:00', 'status' => 'confirmed',
        ])->assertUnprocessable()->assertJsonValidationErrors(['status']);
        $medicationId = $this->postJson('/api/medications', [
            'patient_id' => $patientId, 'name' => 'Remédio', 'dosage' => '5mg', 'schedule_time' => '08:00',
        ])->assertCreated()->assertJsonPath('status', 'pending')->json('id');
        $this->patchJson("/api/medications/$medicationId", ['dosage' => '10mg'])
            ->assertOk()->assertJsonPath('dosage', '10mg');
        $this->patchJson("/api/medications/$medicationId", ['status' => 'confirmed', 'patient_id' => 1])
            ->assertUnprocessable()->assertJsonValidationErrors(['status', 'patient_id']);
        $this->deleteJson("/api/medications/$medicationId")->assertNoContent();
        $this->deleteJson("/api/patients/$patientId")->assertNoContent();
    }

    public function test_postponing_and_confirming_a_dose_records_events_once(): void
    {
        $this->travelTo(Carbon::parse('2026-12-11 20:00:00', 'America/Recife'));
        $user = User::factory()->create();
        $patient = $user->patients()->create(['name' => 'Paciente']);
        $medication = $patient->medications()->create([
            'name' => 'Remédio', 'dosage' => '5mg', 'schedule_time' => '23:55',
        ]);
        Sanctum::actingAs($user);

        $this->patchJson("/api/medications/{$medication->id}/postpone")
            ->assertOk()->assertJsonPath('schedule_time', '23:55')->assertJsonPath('status', 'delayed');
        $this->assertDatabaseHas('medications', ['id' => $medication->id, 'schedule_time' => '23:55']);
        $this->assertDatabaseHas('dose_logs', [
            'medication_id' => $medication->id, 'patient_id' => $patient->id,
            'status' => 'delayed', 'taken_at' => null, 'scheduled_date' => '2026-12-11',
            'scheduled_at' => '2026-12-12 00:10:00',
        ]);
        $this->patchJson("/api/medications/{$medication->id}/postpone")->assertStatus(409);

        $this->patchJson("/api/medications/{$medication->id}/confirm")
            ->assertOk()->assertJsonPath('status', 'confirmed');
        $this->assertDatabaseHas('dose_logs', [
            'medication_id' => $medication->id, 'patient_id' => $patient->id,
            'status' => 'confirmed', 'taken_at' => now()->toDateTimeString(), 'scheduled_date' => '2026-12-11',
            'scheduled_at' => '2026-12-12 00:10:00',
        ]);
        $this->patchJson("/api/medications/{$medication->id}/confirm")->assertStatus(409);
        $this->patchJson("/api/medications/{$medication->id}/postpone")->assertStatus(409);
        $this->assertDatabaseCount('dose_logs', 2);

        $this->travelTo(Carbon::parse('2026-12-12 08:00:00', 'America/Recife'));
        $this->getJson("/api/medications/{$medication->id}")
            ->assertOk()->assertJsonPath('status', 'pending')->assertJsonPath('schedule_time', '23:55');
        $this->patchJson("/api/medications/{$medication->id}/confirm")
            ->assertOk()->assertJsonPath('status', 'confirmed');
        $this->assertDatabaseHas('dose_logs', ['medication_id' => $medication->id, 'status' => 'confirmed', 'scheduled_date' => '2026-12-12']);
    }

    public function test_legacy_log_migration_keeps_unknown_scheduled_time(): void
    {
        $migration = require database_path('migrations/2026_12_11_000001_add_schedule_to_dose_logs.php');
        $migration->down();
        $patient = User::factory()->create()->patients()->create(['name' => 'Paciente']);
        $medication = $patient->medications()->create(['name' => 'Remédio', 'dosage' => '5 mg', 'schedule_time' => '08:00']);
        DB::table('dose_logs')->insert([
            'medication_id' => $medication->id,
            'patient_id' => $patient->id,
            'status' => 'confirmed',
            'created_at' => '2026-12-11 01:30:00',
            'updated_at' => '2026-12-11 01:30:00',
        ]);
        $migration->up();
        $this->assertDatabaseHas('dose_logs', [
            'medication_id' => $medication->id,
            'scheduled_date' => '2026-12-10',
            'scheduled_at' => null,
        ]);
    }

    public function test_incremental_migration_makes_existing_taken_at_nullable(): void
    {
        Schema::table('dose_logs', function (Blueprint $table) {
            $table->timestamp('taken_at')->nullable(false)->change();
        });
        $migration = require database_path('migrations/2026_12_01_030000_make_dose_logs_taken_at_nullable.php');
        $migration->up();

        $column = collect(Schema::getColumns('dose_logs'))->firstWhere('name', 'taken_at');
        $this->assertTrue($column['nullable']);
    }

    public function test_demo_seeder_is_repeatable(): void
    {
        $this->seed();
        $this->seed();
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('patients', 2);
        $this->assertDatabaseCount('medications', 3);
        $this->postJson('/api/login', [
            'email' => 'cuidador@dosa.com',
            'password' => 'senha123',
        ])->assertOk();
    }

    public function test_demo_seeder_refuses_production(): void
    {
        $originalEnvironment = $this->app['env'];
        $this->app['env'] = 'production';
        try {
            $this->expectException(RuntimeException::class);
            (new DatabaseSeeder)->run();
        } finally {
            $this->app['env'] = $originalEnvironment;
        }
    }

    public function test_cors_allows_only_the_configured_frontend_origins(): void
    {
        $headers = ['Origin' => 'http://localhost:5173', 'Access-Control-Request-Method' => 'POST'];
        $this->call('OPTIONS', '/api/login', server: $this->transformHeadersToServerVars($headers))
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');

        $headers['Origin'] = 'https://other.example';
        $this->call('OPTIONS', '/api/login', server: $this->transformHeadersToServerVars($headers))
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }
}
