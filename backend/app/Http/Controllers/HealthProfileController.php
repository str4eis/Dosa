<?php

namespace App\Http\Controllers;

use App\Models\HealthProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class HealthProfileController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        if ($profileId = \App\Support\PatientAccess::profileId($request)) {
            return response()->json(HealthProfile::whereKey($profileId)->get());
        }
        $owned = $request->user()->healthProfiles()->with('treatments')->get();
        $shared = HealthProfile::query()
            ->whereHas('relationships', fn ($query) => $query
                ->where('user_id', $request->user()->id)
                ->where('status', 'active')
                ->where('can_read_profile', true))
            ->with('treatments')
            ->get();

        return response()->json($owned->merge($shared)->unique('id')->values());
    }

    public function store(Request $request): JsonResponse
    {
        abort_if(\App\Support\PatientAccess::isRestrictedProfile($request), 403, 'O acesso do perfil é somente leitura.');
        $data = $request->validate([
            'type' => ['required', 'in:person,animal'],
            'name' => ['required', 'string', 'max:255'],
            'birth_date' => ['nullable', 'date'],
            'age' => ['nullable', 'integer', 'min:0', 'max:150'],
            'species' => ['nullable', 'string', 'max:80', 'required_if:type,animal'],
            'breed' => ['nullable', 'string', 'max:120'],
            'weight' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'is_dependent' => ['sometimes', 'boolean'],
        ]);

        $profile = $request->user()->healthProfiles()->create($data);
        $access = $profile->is_dependent ? $this->issueAccess($profile) : null;

        return response()->json(['profile' => $profile->fresh(), 'access' => $access], 201);
    }

    public function show(Request $request, HealthProfile $healthProfile): JsonResponse
    {
        abort_unless($this->canRead($request, $healthProfile), 404);

        return response()->json($healthProfile->load(['treatments', 'relationships.user:id,name,email']));
    }

    public function update(Request $request, HealthProfile $healthProfile): JsonResponse
    {
        abort_unless(! \App\Support\PatientAccess::isRestrictedProfile($request) && $healthProfile->owner_user_id === $request->user()->id, 403);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'birth_date' => ['sometimes', 'nullable', 'date'],
            'age' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:150'],
            'species' => ['sometimes', 'nullable', 'string', 'max:80'],
            'breed' => ['sometimes', 'nullable', 'string', 'max:120'],
            'weight' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:1000'],
        ]);
        $healthProfile->update($data);

        return response()->json($healthProfile->fresh());
    }

    public function destroy(Request $request, HealthProfile $healthProfile): JsonResponse
    {
        abort_unless(! \App\Support\PatientAccess::isRestrictedProfile($request) && $healthProfile->owner_user_id === $request->user()->id, 403);
        $healthProfile->delete();

        return response()->json(null, 204);
    }

    public function access(Request $request, HealthProfile $healthProfile): JsonResponse
    {
        abort_unless($healthProfile->owner_user_id === $request->user()->id, 403);
        abort_unless($healthProfile->is_dependent, 422, 'Apenas perfis dependentes possuem acesso simplificado.');

        return response()->json($this->issueAccess($healthProfile));
    }

    private function canRead(Request $request, HealthProfile $profile): bool
    {
        return \App\Support\PatientAccess::profileId($request) === $profile->id
            || $profile->owner_user_id === $request->user()->id
            || $profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_read_profile', true)->exists();
    }

    /** @return array{code:string, pin:string, access_uri:string} */
    private function issueAccess(HealthProfile $profile): array
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
            $code = '';
            for ($index = 0; $index < 9; $index++) {
                $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
        } while (HealthProfile::where('access_code', $code)->exists());

        $pin = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $profile->forceFill([
            'access_code' => $code,
            'access_pin_hash' => Hash::make($pin),
        ])->save();

        return [
            'code' => $code,
            'pin' => $pin,
            'access_uri' => url('/login?code='.rawurlencode($code).'&pin='.rawurlencode($pin)),
        ];
    }
}
