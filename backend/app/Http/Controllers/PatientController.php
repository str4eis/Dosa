<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use App\Models\HealthProfile;
use App\Support\PatientAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $patientId = PatientAccess::patientId($request);
        $profile = PatientAccess::profile($request);

        if ($profile) {
            return response()->json([['id' => $profile->id, 'name' => $profile->name, 'age' => $profile->age, 'access_code' => $profile->access_code]]);
        }

        return response()->json(
            $patientId
                ? Patient::whereKey($patientId)->get()
                : $request->user()->patients()->get(),
        );
    }

    public function store(Request $request): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null || PatientAccess::profileId($request) !== null, 403, 'O acesso do paciente é somente leitura.');

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'age' => ['nullable', 'integer', 'min:0', 'max:130'],
            'phone' => ['nullable', 'string', 'max:32'],
            'user_id' => ['prohibited'],
        ]);

        $patient = $request->user()->patients()->create($data);
        HealthProfile::create([
            'owner_user_id' => $request->user()->id, 'legacy_patient_id' => $patient->id, 'type' => 'person', 'name' => $patient->name,
            'age' => $patient->age, 'is_dependent' => true,
        ]);
        $access = $this->issueAccess($patient);

        return response()->json([...$patient->fresh()->toArray(), 'access' => $access], 201);
    }

    public function generateAccess(Request $request, string $patient): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null || PatientAccess::profileId($request) !== null, 403, 'O acesso do paciente é somente leitura.');

        $patient = $request->user()->patients()->findOrFail($patient);

        return response()->json($this->issueAccess($patient));
    }

    public function show(Request $request, string $patient): JsonResponse
    {
        $patientId = PatientAccess::patientId($request);
        $profile = PatientAccess::profile($request);
        if ($profile) {
            abort_unless((int) $patient === $profile->id, 404);
            return response()->json(['id' => $profile->id, 'name' => $profile->name, 'age' => $profile->age, 'access_code' => $profile->access_code]);
        }
        abort_if($patientId !== null && $patientId !== (int) $patient, 404);

        return response()->json($request->user()->patients()->findOrFail($patient));
    }

    public function update(Request $request, string $patient): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null || PatientAccess::profileId($request) !== null, 403, 'O acesso do paciente é somente leitura.');
        $patient = $request->user()->patients()->findOrFail($patient);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'age' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:130'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:32'],
            'user_id' => ['prohibited'],
        ]);
        $patient->update($data);

        return response()->json($patient);
    }

    public function destroy(Request $request, string $patient): JsonResponse
    {
        abort_if(PatientAccess::patientId($request) !== null || PatientAccess::profileId($request) !== null, 403, 'O acesso do paciente é somente leitura.');
        $request->user()->patients()->findOrFail($patient)->delete();

        return response()->json(null, 204);
    }

    /** @return array{code: string, pin: string, access_uri: string} */
    private function issueAccess(Patient $patient): array
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
            $suffix = '';
            for ($i = 0; $i < 6; $i++) {
                $suffix .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
            $code = 'DOSA-'.$suffix;
        } while (Patient::where('access_code', $code)->exists());

        $pin = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $patient->forceFill([
            'access_code' => $code,
            'access_pin_hash' => Hash::make($pin),
        ])->save();

        return ['code' => $code, 'pin' => $pin, 'access_uri' => url('/login?code='.rawurlencode($code).'&pin='.rawurlencode($pin))];
    }
}
