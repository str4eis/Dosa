<?php

namespace App\Http\Controllers;

use App\Models\Medication;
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

        if ($patientId !== null) {
            return Medication::query()->where('patient_id', $patientId);
        }

        return Medication::query()->whereHas(
            'patient',
            fn (Builder $query) => $query->where('user_id', $request->user()->id),
        );
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->ownedMedications($request)->get());
    }

    public function store(Request $request): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null, 403, 'O acesso do paciente é somente leitura.');

        $data = $request->validate([
            'patient_id' => ['required', 'integer'],
            'name' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:255'],
            'schedule_time' => ['required', 'date_format:H:i'],
            'instructions' => ['nullable', 'string', 'max:2000'],
            'color' => ['nullable', 'string', 'max:32', 'regex:/^[a-z0-9-]+$/'],
            'status' => ['prohibited'],
        ]);
        $patient = $request->user()->patients()->findOrFail($data['patient_id']);
        unset($data['patient_id']);

        return response()->json($patient->medications()->create($data)->refresh(), 201);
    }

    public function show(Request $request, string $medication): JsonResponse
    {
        return response()->json($this->ownedMedications($request)->findOrFail($medication));
    }

    public function update(Request $request, string $medication): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null, 403, 'O acesso do paciente é somente leitura.');
        $medication = $this->ownedMedications($request)->findOrFail($medication);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'dosage' => ['sometimes', 'required', 'string', 'max:255'],
            'schedule_time' => ['sometimes', 'required', 'date_format:H:i'],
            'instructions' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'color' => ['sometimes', 'nullable', 'string', 'max:32', 'regex:/^[a-z0-9-]+$/'],
            'patient_id' => ['prohibited'],
            'status' => ['prohibited'],
        ]);
        $medication->update($data);

        return response()->json($medication);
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
