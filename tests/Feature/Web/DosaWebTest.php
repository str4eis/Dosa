<?php

namespace Tests\Feature\Web;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DosaWebTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_registration_login_and_logout_use_web_sessions(): void
    {
        $this->get('/paciente/home')->assertRedirect('/login');
        $this->get('/cuidador/dashboard')->assertRedirect('/login');
        $this->post('/cadastro', [
            'name' => 'Cuidadora', 'email' => 'cuidadora@example.test', 'password' => 'password123', 'mode' => 'caregiver',
        ])->assertRedirect(route('caregiver.dashboard'));
        $this->assertAuthenticated();
        $this->post('/logout')->assertRedirect(route('welcome'));
        $this->assertGuest();
        $this->from('/login')->post('/login', [
            'email' => 'cuidadora@example.test', 'password' => 'errada', 'mode' => 'patient',
        ])->assertSessionHasErrors('email');
        $this->post('/login', [
            'email' => 'cuidadora@example.test', 'password' => 'password123', 'mode' => 'patient',
        ])->assertRedirect(route('patient.home'));
        $this->assertAuthenticated();
    }

    public function test_caregiver_can_create_patient_and_medication_with_validation(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->from('/cuidador/pacientes')->post('/cuidador/pacientes', [
            'name' => 'Ana', 'user_id' => 999,
        ])->assertSessionHasErrors('user_id');
        $this->actingAs($user)->from('/cuidador/pacientes')->post('/cuidador/pacientes', [
            'name' => 'Ana', 'age' => 80, 'phone' => '123',
        ])->assertRedirect(route('caregiver.patients'))->assertSessionHas('status');
        $patient = $user->patients()->firstOrFail();
        $this->post('/cuidador/medicamentos', [
            'patient_id' => $patient->id, 'name' => 'Remédio', 'dosage' => '5 mg', 'schedule_time' => '25:30',
        ])->assertSessionHasErrors('schedule_time');
        $this->post('/cuidador/medicamentos', [
            'patient_id' => $patient->id, 'name' => 'Remédio', 'dosage' => '5 mg', 'schedule_time' => '08:00', 'status' => 'confirmed',
        ])->assertSessionHasErrors('status');
        $this->post('/cuidador/medicamentos', [
            'patient_id' => $patient->id, 'name' => 'Remédio', 'dosage' => '5 mg', 'schedule_time' => '08:00',
        ])->assertRedirect(route('caregiver.agenda'))->assertSessionHas('status');
        $this->assertDatabaseHas('medications', ['patient_id' => $patient->id, 'schedule_time' => '08:00', 'status' => 'pending']);
        $this->get('/cuidador/dashboard')->assertOk()->assertSee('Remédio');
        $this->get('/cuidador/pacientes')->assertOk()->assertSee('Ana');
        $this->get('/cuidador/agenda')->assertOk()->assertSee('Remédio');
    }

    public function test_foreign_patients_and_doses_are_not_accessible(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $own = $owner->patients()->create(['name' => 'Minha paciente']);
        $foreign = $other->patients()->create(['name' => 'Paciente alheio']);
        $medication = $foreign->medications()->create(['name' => 'Segredo', 'dosage' => '1 mg', 'schedule_time' => '08:00']);
        $this->actingAs($owner)->withSession(['active_patient_id' => $foreign->id])
            ->get('/paciente/home')->assertOk()->assertSee($own->name)->assertDontSee('Segredo');
        $this->get('/cuidador/pacientes')->assertDontSee($foreign->name);
        $this->post('/cuidador/paciente-ativo', ['patient_id' => $foreign->id])->assertNotFound();
        $this->post('/cuidador/medicamentos', [
            'patient_id' => $foreign->id, 'name' => 'Novo', 'dosage' => '5 mg', 'schedule_time' => '09:00',
        ])->assertNotFound();
        $this->patch("/paciente/doses/{$medication->id}/confirmar")->assertNotFound();
        $this->patch("/paciente/doses/{$medication->id}/adiar")->assertNotFound();
        $this->assertDatabaseCount('dose_logs', 0);
    }

    public function test_patient_sees_next_dose_and_actions_record_events_once(): void
    {
        $this->travelTo(Carbon::parse('2026-12-11 07:00:00', 'America/Recife'));
        $user = User::factory()->create();
        $patient = $user->patients()->create(['name' => 'Paciente']);
        $late = $patient->medications()->create(['name' => 'Mais tarde', 'dosage' => '10 mg', 'schedule_time' => '23:55']);
        $early = $patient->medications()->create(['name' => 'Mais cedo', 'dosage' => '5 mg', 'schedule_time' => '08:00']);
        $this->actingAs($user)->get('/paciente/home')->assertOk()->assertSeeInOrder(['Mais cedo', 'Mais tarde']);
        $this->from('/paciente/home')->patch("/paciente/doses/{$late->id}/adiar")->assertRedirect('/paciente/home')->assertSessionHas('status');
        $this->assertDatabaseHas('medications', ['id' => $late->id, 'schedule_time' => '23:55']);
        $this->assertDatabaseHas('dose_logs', ['medication_id' => $late->id, 'patient_id' => $patient->id, 'status' => 'delayed', 'taken_at' => null, 'scheduled_date' => '2026-12-11', 'scheduled_at' => '2026-12-12 00:10:00']);
        $this->from('/paciente/home')->patch("/paciente/doses/{$early->id}/confirmar")->assertRedirect('/paciente/home')->assertSessionHas('status');
        $this->assertDatabaseHas('dose_logs', ['medication_id' => $early->id, 'patient_id' => $patient->id, 'status' => 'confirmed', 'scheduled_date' => '2026-12-11']);
        $this->from('/paciente/home')->patch("/paciente/doses/{$early->id}/confirmar")->assertRedirect('/paciente/home')->assertSessionHas('status', 'Dose já confirmada.');
        $this->from('/paciente/home')->patch("/paciente/doses/{$early->id}/adiar")->assertRedirect('/paciente/home')->assertSessionHas('status', 'Uma dose confirmada não pode ser adiada.');
        $this->assertDatabaseCount('dose_logs', 2);
        $this->travelTo(Carbon::parse('2026-12-12 07:00:00', 'America/Recife'));
        $this->get('/paciente/home')->assertOk()->assertSeeInOrder(['Mais cedo', 'Mais tarde']);
        $this->get('/cuidador/dashboard')->assertSee('0/2');
    }

    public function test_postponed_doses_are_ordered_by_effective_time(): void
    {
        $this->travelTo(Carbon::parse('2026-12-11 07:00:00', 'America/Recife'));
        $user = User::factory()->create();
        $patient = $user->patients()->create(['name' => 'Paciente']);
        $first = $patient->medications()->create(['name' => 'Dose adiada', 'dosage' => '5 mg', 'schedule_time' => '08:00']);
        $patient->medications()->create(['name' => 'Outra dose', 'dosage' => '5 mg', 'schedule_time' => '08:05']);
        $this->actingAs($user)->from('/paciente/home')->patch("/paciente/doses/{$first->id}/adiar")->assertRedirect();
        $this->from('/paciente/home')->patch("/paciente/doses/{$first->id}/adiar")
            ->assertRedirect('/paciente/home')->assertSessionHas('status', 'Esta dose já foi adiada.');
        $this->get('/paciente/home')->assertSeeInOrder(['<h2>Outra dose</h2>', 'Dose adiada'], false);
        $this->get('/cuidador/agenda')->assertSeeInOrder(['Outra dose', 'Dose adiada']);
    }

    public function test_stale_patient_form_cannot_confirm_the_next_days_dose(): void
    {
        $this->travelTo(Carbon::parse('2026-12-12 00:01:00', 'America/Recife'));
        $user = User::factory()->create();
        $patient = $user->patients()->create(['name' => 'Paciente']);
        $medication = $patient->medications()->create(['name' => 'Remédio', 'dosage' => '5 mg', 'schedule_time' => '08:00']);

        $this->actingAs($user)->from('/paciente/home')->patch("/paciente/doses/{$medication->id}/confirmar", [
            'scheduled_date' => '2026-12-11',
        ])->assertRedirect('/paciente/home')->assertSessionHas('status', 'O ciclo exibido terminou. Confira as doses de hoje.');
        $this->assertDatabaseCount('dose_logs', 0);
    }

    public function test_accessibility_preferences_are_validated_and_applied_to_the_session(): void
    {
        $this->actingAs(User::factory()->create())->from('/paciente/home')->patch('/acessibilidade', [
            'font_scale' => 'xlarge', 'high_contrast' => '1',
        ])->assertRedirect('/paciente/home')->assertSessionHas('status');
        $this->get('/paciente/home')->assertOk()->assertSee('font-xlarge high-contrast', false);
        $this->patch('/acessibilidade', ['font_scale' => 'invalid', 'high_contrast' => '2'])
            ->assertSessionHasErrors(['font_scale', 'high_contrast']);
        $this->patch('/acessibilidade', ['font_scale' => 'normal', 'high_contrast' => '0']);
        $this->get('/paciente/home')->assertSee('font-normal ', false)->assertDontSee('font-normal high-contrast', false);
    }
}
