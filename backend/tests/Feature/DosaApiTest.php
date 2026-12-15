<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\HealthProfile;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use RuntimeException;
use Tests\TestCase;
use Carbon\Carbon;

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

    public function test_account_can_create_a_dependent_profile_with_a_nine_character_access_code(): void
    {
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);

        $response = $this->postJson('/api/health-profiles', [
            'type' => 'person', 'name' => 'Maria', 'age' => 79, 'is_dependent' => true,
        ])->assertCreated();

        $this->assertDatabaseHas('health_profiles', [
            'owner_user_id' => $owner->id, 'name' => 'Maria', 'is_dependent' => true,
        ]);
        $this->assertMatchesRegularExpression('/^[A-Z2-9]{9}$/', $response->json('access.code'));
        $this->assertSame(6, strlen($response->json('access.pin')));
        $this->assertStringContainsString('/login?code=', $response->json('access.access_uri'));
    }

    public function test_relationship_invitation_can_be_accepted_and_controls_treatment_write_access(): void
    {
        $owner = User::factory()->create(['email' => 'owner@example.test']);
        $relative = User::factory()->create(['email' => 'relative@example.test']);
        $profile = $owner->healthProfiles()->create(['type' => 'animal', 'name' => 'Thor', 'species' => 'cachorro']);

        Sanctum::actingAs($owner);
        $relationship = $this->postJson("/api/health-profiles/{$profile->id}/relationships", [
            'email' => $relative->email, 'role' => 'caregiver', 'can_read_profile' => true,
            'can_administer_doses' => true, 'can_manage_treatments' => false,
        ])->assertCreated()->json('id');

        Sanctum::actingAs($relative);
        $this->patchJson("/api/relationships/{$relationship}/accept")
            ->assertOk()->assertJsonPath('profile.name', 'Thor');
        $this->getJson('/api/health-profiles')->assertOk()->assertJsonFragment(['name' => 'Thor']);

        $this->postJson('/api/treatments', [
            'health_profile_id' => $profile->id, 'name' => 'Rotina do Thor',
        ])->assertForbidden();

        Sanctum::actingAs($owner);
        $treatment = $this->postJson('/api/treatments', [
            'health_profile_id' => $profile->id, 'name' => 'Rotina do Thor', 'purpose' => 'Recuperação',
        ])->assertCreated()->json('id');
        $this->getJson("/api/treatments/{$treatment}")->assertOk()
            ->assertJsonPath('profile.name', 'Thor');
    }

    public function test_treatment_medication_generates_dated_occurrences_and_records_the_actor(): void
    {
        $owner = User::factory()->create();
        $profile = $owner->healthProfiles()->create(['type' => 'person', 'name' => 'Rafael']);
        $treatment = $profile->treatments()->create(['created_by' => $owner->id, 'name' => 'Rotina diária']);
        $medication = $treatment->medications()->create([
            'name' => 'Vitamina D', 'dosage' => '1 cápsula', 'schedule_time' => '08:00',
            'schedule_times' => ['08:00', '20:00'],
        ]);
        Sanctum::actingAs($owner);

        $date = Carbon::today()->toDateString();
        $occurrences = $this->getJson('/api/dose-occurrences?date='.$date)
            ->assertOk()->assertJsonCount(2)->json();
        $this->assertSame($medication->id, $occurrences[0]['medication']['id']);

        $this->patchJson('/api/dose-occurrences/'.$occurrences[0]['id'].'/record', [
            'taken_at' => Carbon::today()->setTime(8, 4)->toIso8601String(),
        ])->assertOk()->assertJsonPath('status', 'taken')
            ->assertJsonPath('recorder.id', $owner->id);
        $this->assertDatabaseHas('dose_occurrences', [
            'id' => $occurrences[0]['id'], 'status' => 'taken', 'recorded_by' => $owner->id,
        ]);
    }

    public function test_wellbeing_is_saved_once_per_day_and_requires_share_permission(): void
    {
        $owner = User::factory()->create();
        $viewer = User::factory()->create();
        $profile = $owner->healthProfiles()->create(['type' => 'person', 'name' => 'Rafael']);
        $profile->relationships()->create([
            'user_id' => $viewer->id,
            'invited_by' => $owner->id, 'status' => 'active', 'can_read_wellbeing' => true,
        ]);

        Sanctum::actingAs($owner);
        $this->postJson('/api/wellbeing', [
            'health_profile_id' => $profile->id, 'recorded_for' => '2026-12-15', 'mood' => 4,
            'note' => 'Melhor depois do almoço',
        ])->assertCreated()->assertJsonPath('mood', 4);
        $this->postJson('/api/wellbeing', [
            'health_profile_id' => $profile->id, 'recorded_for' => '2026-12-15', 'mood' => 5,
        ])->assertCreated();
        $this->getJson('/api/wellbeing?health_profile_id='.$profile->id)->assertOk()->assertJsonCount(1)
            ->assertJsonPath('0.mood', 5);

        Sanctum::actingAs($viewer);
        $this->getJson('/api/wellbeing?health_profile_id='.$profile->id)->assertOk();
    }

    public function test_notification_preferences_are_created_with_safe_defaults_and_can_be_changed(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $this->getJson('/api/notification-preferences')->assertOk()
            ->assertJsonPath('reminder_enabled', true)
            ->assertJsonPath('web_push_enabled', false);
        $this->patchJson('/api/notification-preferences', [
            'reminder_enabled' => false, 'web_push_enabled' => true,
        ])->assertOk()->assertJsonPath('reminder_enabled', false)
            ->assertJsonPath('web_push_enabled', true);
    }

    public function test_treatment_changes_keep_before_and_after_snapshots_with_author(): void
    {
        $owner = User::factory()->create();
        $profile = $owner->healthProfiles()->create(['type' => 'person', 'name' => 'Paciente']);
        $treatment = $profile->treatments()->create(['created_by' => $owner->id, 'name' => 'Pressão']);
        Sanctum::actingAs($owner);

        $this->patchJson('/api/treatments/'.$treatment->id, [
            'name' => 'Pressão arterial', 'status' => 'paused', 'change_reason' => 'Revisão na consulta',
        ])->assertOk()->assertJsonPath('versions.0.reason', 'Revisão na consulta');
        $this->assertDatabaseHas('treatment_versions', [
            'treatment_id' => $treatment->id, 'changed_by' => $owner->id, 'reason' => 'Revisão na consulta',
        ]);
        $this->assertDatabaseHas('treatments', ['id' => $treatment->id, 'name' => 'Pressão arterial', 'status' => 'paused']);
    }

    public function test_owner_can_grant_and_revoke_permissions_for_one_treatment(): void
    {
        $owner = User::factory()->create();
        $relative = User::factory()->create(['email' => 'permission@example.test']);
        $profile = $owner->healthProfiles()->create(['type' => 'person', 'name' => 'Paciente']);
        $treatment = $profile->treatments()->create(['created_by' => $owner->id, 'name' => 'Rotina']);
        Sanctum::actingAs($owner);
        $permission = $this->postJson('/api/treatments/'.$treatment->id.'/permissions', [
            'email' => $relative->email, 'can_read' => true, 'can_administer' => true, 'can_write' => false,
        ])->assertCreated()->assertJsonPath('can_administer', true)->json('id');
        $this->patchJson('/api/treatment-permissions/'.$permission, ['can_write' => true])
            ->assertOk()->assertJsonPath('can_write', true);
        $this->deleteJson('/api/treatment-permissions/'.$permission)->assertNoContent();
        $this->assertDatabaseMissing('treatment_permissions', ['id' => $permission]);
    }

    public function test_treatment_report_combines_adherence_occurrences_wellbeing_and_versions(): void
    {
        $owner = User::factory()->create();
        $profile = $owner->healthProfiles()->create(['type' => 'person', 'name' => 'Paciente']);
        $treatment = $profile->treatments()->create(['created_by' => $owner->id, 'name' => 'Rotina']);
        $medication = $treatment->medications()->create(['name' => 'Remédio', 'dosage' => '1 comprimido', 'schedule_time' => '08:00']);
        $occurrence = $medication->occurrences()->create(['treatment_id' => $treatment->id, 'scheduled_for' => '2026-12-15 08:00:00', 'status' => 'taken', 'taken_at' => '2026-12-15 08:05:00', 'recorded_at' => '2026-12-15 08:05:00', 'recorded_by' => $owner->id]);
        $profile->wellbeingRecords()->create(['recorded_by' => $owner->id, 'recorded_for' => '2026-12-15', 'mood' => 4]);
        Sanctum::actingAs($owner);

        $this->getJson('/api/treatments/'.$treatment->id.'/report?from=2026-12-15&to=2026-12-15')
            ->assertOk()->assertJsonPath('summary.scheduled', 1)->assertJsonPath('summary.taken', 1)
            ->assertJsonPath('summary.adherence', 100)->assertJsonPath('occurrences.0.id', $occurrence->id)
            ->assertJsonPath('wellbeing.0.mood', 4);
    }

    public function test_dependent_health_profile_qr_credentials_open_only_that_profile(): void
    {
        $owner = User::factory()->create();
        $profile = $owner->healthProfiles()->create(['type' => 'person', 'name' => 'Dependente', 'is_dependent' => true]);
        $treatment = $profile->treatments()->create(['created_by' => $owner->id, 'name' => 'Rotina']);
        $medication = $treatment->medications()->create(['name' => 'Remédio', 'dosage' => '1mg', 'schedule_time' => '08:00']);
        Sanctum::actingAs($owner);
        $access = $this->postJson('/api/health-profiles/'.$profile->id.'/access')->assertOk()->json();

        $login = $this->postJson('/api/patient/login', ['code' => $access['code'], 'pin' => $access['pin']])
            ->assertOk()->assertJsonPath('profile.id', $profile->id);
        $this->app['auth']->forgetGuards();
        $headers = ['Authorization' => 'Bearer '.$login->json('token')];
        $this->getJson('/api/patients', $headers)->assertOk()->assertJsonPath('0.id', $profile->id);
        $this->getJson('/api/medications', $headers)->assertOk()->assertJsonPath('0.id', $medication->id);
        $this->getJson('/api/health-profiles', $headers)->assertOk()->assertJsonPath('0.id', $profile->id);
        $this->getJson('/api/treatments', $headers)->assertOk()->assertJsonPath('0.id', $treatment->id);
        $this->patchJson('/api/treatments/'.$treatment->id, ['name' => 'Alteração indevida'], $headers)->assertForbidden();
        $this->patchJson('/api/health-profiles/'.$profile->id, ['name' => 'Outro nome'], $headers)->assertForbidden();
    }


    public function test_patient_access_login_is_scoped_and_read_only(): void
    {
        $owner = User::factory()->create();
        $patient = $owner->patients()->create(['name' => 'Paciente com acesso']);
        $medication = $patient->medications()->create([
            'name' => 'Losartana', 'dosage' => '50mg', 'schedule_time' => '08:00',
        ]);

        $ownerToken = $owner->createToken('caregiver-test')->plainTextToken;
        $access = $this->postJson("/api/patients/{$patient->id}/access", [], [
            'Authorization' => "Bearer $ownerToken",
        ])->assertOk()
            ->assertJsonStructure(['code', 'pin'])
            ->json();
        $this->app['auth']->forgetGuards();

        $login = $this->postJson('/api/patient/login', [
            'code' => $access['code'],
            'pin' => $access['pin'],
        ])->assertOk()->assertJsonPath('patient.id', $patient->id);

        $headers = ['Authorization' => 'Bearer '.$login->json('token')];
        $this->getJson('/api/patients', $headers)->assertOk()
            ->assertJsonCount(1)->assertJsonPath('0.id', $patient->id);
        $this->getJson('/api/medications', $headers)->assertOk()
            ->assertJsonCount(1)->assertJsonPath('0.id', $medication->id);
        $this->getJson('/api/user', $headers)->assertOk()
            ->assertJsonPath('patient.id', $patient->id);
        $this->postJson('/api/medications', [
            'patient_id' => $patient->id, 'name' => 'Novo', 'dosage' => '1mg', 'schedule_time' => '09:00',
        ], $headers)->assertForbidden();
        $this->postJson("/api/patients/{$patient->id}/access", [], $headers)->assertForbidden();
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
        $user = User::factory()->create();
        $patient = $user->patients()->create(['name' => 'Paciente']);
        $medication = $patient->medications()->create([
            'name' => 'Remédio', 'dosage' => '5mg', 'schedule_time' => '23:55',
        ]);
        Sanctum::actingAs($user);

        $this->patchJson("/api/medications/{$medication->id}/postpone")
            ->assertOk()->assertJsonPath('schedule_time', '00:10')->assertJsonPath('status', 'delayed');
        $this->assertDatabaseHas('dose_logs', [
            'medication_id' => $medication->id, 'patient_id' => $patient->id,
            'status' => 'delayed', 'taken_at' => null,
        ]);

        $this->travelTo(now()->startOfSecond());
        $this->patchJson("/api/medications/{$medication->id}/confirm")
            ->assertOk()->assertJsonPath('status', 'confirmed');
        $this->assertDatabaseHas('dose_logs', [
            'medication_id' => $medication->id, 'patient_id' => $patient->id,
            'status' => 'confirmed', 'taken_at' => now()->toDateTimeString(),
        ]);
        $this->patchJson("/api/medications/{$medication->id}/confirm")->assertStatus(409);
        $this->patchJson("/api/medications/{$medication->id}/postpone")->assertStatus(409);
        $this->assertDatabaseCount('dose_logs', 2);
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
