<?php

namespace App\Http\Controllers;

use App\Models\HealthProfile;
use App\Models\Treatment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TreatmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $profiles = HealthProfile::where('owner_user_id', $request->user()->id)
            ->orWhereHas('relationships', fn ($query) => $query
                ->where('user_id', $request->user()->id)->where('status', 'active')
                ->where('can_read_profile', true));

        return response()->json(Treatment::whereIn('health_profile_id', $profiles->select('id'))
            ->with(['profile:id,name,type', 'author:id,name'])->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $profile = HealthProfile::findOrFail($data['health_profile_id']);
        abort_unless($this->canWriteProfile($request, $profile), 403);
        unset($data['health_profile_id']);
        $treatment = $profile->treatments()->create([...$data, 'created_by' => $request->user()->id]);

        return response()->json($treatment->load('profile:id,name,type'), 201);
    }

    public function show(Request $request, Treatment $treatment): JsonResponse
    {
        abort_unless($this->canReadProfile($request, $treatment->profile), 404);

        return response()->json($treatment->load(['profile:id,name,type', 'author:id,name', 'permissions.user:id,name,email']));
    }

    public function update(Request $request, Treatment $treatment): JsonResponse
    {
        abort_unless($this->canWriteProfile($request, $treatment->profile), 403);
        $data = $this->validated($request, false);
        unset($data['health_profile_id']);
        $treatment->update($data);

        return response()->json($treatment->fresh());
    }

    private function validated(Request $request, bool $profileRequired = true): array
    {
        return $request->validate([
            'health_profile_id' => [$profileRequired ? 'required' : 'sometimes', 'integer', 'exists:health_profiles,id'],
            'name' => ['required', 'string', 'max:255'],
            'purpose' => ['nullable', 'string', 'max:255'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['sometimes', 'in:active,paused,completed'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);
    }

    private function canReadProfile(Request $request, HealthProfile $profile): bool
    {
        return $profile->owner_user_id === $request->user()->id
            || $profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_read_profile', true)->exists();
    }

    private function canWriteProfile(Request $request, HealthProfile $profile): bool
    {
        return $profile->owner_user_id === $request->user()->id
            || $profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_manage_treatments', true)->exists();
    }
}
