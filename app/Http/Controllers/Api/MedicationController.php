<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMedicationRequest;
use App\Models\Medication;
use App\Services\DoseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicationController extends Controller
{
    private function ownedMedications(Request $request): Builder
    {
        return Medication::query()->with('currentDoseLogs')->whereHas(
            'patient',
            fn (Builder $query) => $query->where('user_id', $request->user()->id),
        );
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->ownedMedications($request)->get());
    }

    public function store(StoreMedicationRequest $request): JsonResponse
    {
        $data = $request->validated();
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
        $medication = $this->ownedMedications($request)->findOrFail($medication);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'dosage' => ['sometimes', 'required', 'string', 'max:255'],
            'schedule_time' => ['sometimes', 'required', 'date_format:H:i'],
            'instructions' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'patient_id' => ['prohibited'],
            'status' => ['prohibited'],
        ]);
        $medication->update($data);

        return response()->json($medication);
    }

    public function destroy(Request $request, string $medication): JsonResponse
    {
        $this->ownedMedications($request)->findOrFail($medication)->delete();

        return response()->json(null, 204);
    }

    public function confirmDose(Request $request, string $medication, DoseService $doses): JsonResponse
    {
        return response()->json($doses->confirm($request->user(), $medication));
    }

    public function postponeDose(Request $request, string $medication, DoseService $doses): JsonResponse
    {
        return response()->json($doses->postpone($request->user(), $medication));
    }
}
