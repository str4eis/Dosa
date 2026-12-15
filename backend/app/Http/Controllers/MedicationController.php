<?php

namespace App\Http\Controllers;

use App\Models\Medication;
use App\Models\Treatment;
use App\Support\PatientAccess;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MedicationController extends Controller
{
    private function ownedMedications(Request $request): Builder
    {
        $patientId = PatientAccess::patientId($request);
        $profileId = PatientAccess::profileId($request);

        if ($patientId !== null) {
            return Medication::query()->where('patient_id', $patientId);
        }

        if ($profileId !== null) {
            return Medication::query()->whereHas('treatment', fn (Builder $treatment) => $treatment->where('health_profile_id', $profileId));
        }

        return Medication::query()->where(function (Builder $query) use ($request) {
            $query->whereHas('patient', fn (Builder $patient) => $patient->where('user_id', $request->user()->id))
                ->orWhereHas('treatment.profile', fn (Builder $profile) => $profile
                    ->where('owner_user_id', $request->user()->id)
                    ->orWhereHas('relationships', fn (Builder $relationship) => $relationship
                        ->where('user_id', $request->user()->id)->where('status', 'active')->where('can_read_profile', true)));
        });
    }

    public function index(Request $request): JsonResponse
    {
        $profileId = PatientAccess::profileId($request);
        $medications = $this->ownedMedications($request)->with('treatment')->get();
        if ($profileId !== null) {
            return response()->json($medications->map(function (Medication $medication) use ($profileId) {
                $data = $medication->toArray();
                $data['patient_id'] = $medication->patient_id ?? $profileId;
                return $data;
            }));
        }
        return response()->json($medications);
    }

    public function store(Request $request): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null || PatientAccess::profileId($request) !== null, 403, 'O acesso do paciente é somente leitura.');

        $data = $request->validate([
            'patient_id' => ['nullable', 'integer', 'required_without:treatment_id'],
            'treatment_id' => ['nullable', 'integer', 'exists:treatments,id'],
            'name' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:255'],
            'schedule_time' => ['nullable', 'date_format:H:i', 'required_without:schedule_times'],
            'schedule_times' => ['nullable', 'array', 'min:1', 'required_without:schedule_time'],
            'schedule_times.*' => ['date_format:H:i'],
            'instructions' => ['nullable', 'string', 'max:2000'],
            'color' => ['nullable', 'string', 'max:32', 'regex:/^[a-z0-9-]+$/'],
            'status' => ['prohibited'],
        ]);
        $patient = ! empty($data['patient_id']) ? $request->user()->patients()->findOrFail($data['patient_id']) : null;
        $treatment = ! empty($data['treatment_id']) ? Treatment::findOrFail($data['treatment_id']) : null;
        if ($treatment) {
            abort_unless($this->canWriteTreatment($request, $treatment), 403);
        }
        unset($data['patient_id']);
        $medication = $treatment ? $treatment->medications()->create($data) : $patient->medications()->create($data);

        return response()->json($medication->refresh(), 201);
    }

    public function show(Request $request, string $medication): JsonResponse
    {
        return response()->json($this->ownedMedications($request)->findOrFail($medication));
    }

    public function update(Request $request, string $medication): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null || PatientAccess::profileId($request) !== null, 403, 'O acesso do paciente é somente leitura.');
        $medication = $this->ownedMedications($request)->findOrFail($medication);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'dosage' => ['sometimes', 'required', 'string', 'max:255'],
            'schedule_time' => ['sometimes', 'required', 'date_format:H:i'],
            'schedule_times' => ['sometimes', 'array', 'min:1'],
            'schedule_times.*' => ['date_format:H:i'],
            'instructions' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'color' => ['sometimes', 'nullable', 'string', 'max:32', 'regex:/^[a-z0-9-]+$/'],
            'patient_id' => ['prohibited'],
            'treatment_id' => ['sometimes', 'nullable', 'integer', 'exists:treatments,id'],
            'status' => ['prohibited'],
        ]);
        $medication->update($data);

        return response()->json($medication);
    }

    private function canWriteTreatment(Request $request, Treatment $treatment): bool
    {
        return ! PatientAccess::isRestrictedProfile($request) && $treatment->profile->owner_user_id === $request->user()->id
            || $treatment->permissions()->where('user_id', $request->user()->id)
                ->where('can_write', true)->exists()
            || $treatment->profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_manage_treatments', true)->exists();
    }

    public function destroy(Request $request, string $medication): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null, 403, 'O acesso do paciente é somente leitura.');
        $this->ownedMedications($request)->findOrFail($medication)->delete();

        return response()->json(null, 204);
    }

    public function confirmDose(Request $request, string $medication): JsonResponse
    {
        $medication = DB::transaction(function () use ($request, $medication) {
            $medication = $this->ownedMedications($request)->lockForUpdate()->findOrFail($medication);
            abort_if($medication->status === 'confirmed', 409, 'Dose já confirmada.');
            $medication->status = 'confirmed';
            $medication->save();
            $medication->doseLogs()->create([
                'patient_id' => $medication->patient_id,
                'status' => 'confirmed',
                'taken_at' => now(),
            ]);

            return $medication;
        });

        return response()->json($medication);
    }

    public function postponeDose(Request $request, string $medication): JsonResponse
    {
        $medication = DB::transaction(function () use ($request, $medication) {
            $medication = $this->ownedMedications($request)->lockForUpdate()->findOrFail($medication);
            abort_if($medication->status === 'confirmed', 409, 'Uma dose confirmada não pode ser adiada.');
            $medication->schedule_time = Carbon::createFromFormat('!H:i', $medication->schedule_time)
                ->addMinutes(15)->format('H:i');
            $medication->status = 'delayed';
            $medication->save();
            $medication->doseLogs()->create([
                'patient_id' => $medication->patient_id,
                'status' => 'delayed',
                'taken_at' => null,
            ]);

            return $medication;
        });

        return response()->json($medication);
    }
}
