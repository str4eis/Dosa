<?php

namespace App\Http\Controllers;

use App\Models\CareRelationship;
use App\Models\HealthProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CareRelationshipController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->careRelationships()->with('profile:id,name,type')->get());
    }

    public function store(Request $request, HealthProfile $healthProfile): JsonResponse
    {
        abort_unless(! \App\Support\PatientAccess::isRestrictedProfile($request) && $healthProfile->owner_user_id === $request->user()->id, 403);
        $data = $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'role' => ['sometimes', 'in:companion,caregiver,professional,tutor'],
            'can_read_profile' => ['sometimes', 'boolean'],
            'can_read_wellbeing' => ['sometimes', 'boolean'],
            'can_manage_treatments' => ['sometimes', 'boolean'],
            'can_administer_doses' => ['sometimes', 'boolean'],
            'can_manage_relationships' => ['sometimes', 'boolean'],
        ]);
        $invitee = User::where('email', $data['email'])->firstOrFail();
        abort_if($invitee->id === $request->user()->id, 422, 'A própria conta já possui este perfil.');
        $relationship = CareRelationship::updateOrCreate(
            ['health_profile_id' => $healthProfile->id, 'user_id' => $invitee->id],
            [
                'invited_by' => $request->user()->id,
                'role' => $data['role'] ?? 'companion',
                'status' => 'pending',
                'can_read_profile' => $data['can_read_profile'] ?? true,
                'can_read_wellbeing' => $data['can_read_wellbeing'] ?? false,
                'can_manage_treatments' => $data['can_manage_treatments'] ?? false,
                'can_administer_doses' => $data['can_administer_doses'] ?? false,
                'can_manage_relationships' => $data['can_manage_relationships'] ?? false,
            ],
        );

        return response()->json($relationship->load('user:id,name,email'), 201);
    }

    public function accept(Request $request, CareRelationship $careRelationship): JsonResponse
    {
        abort_unless($careRelationship->user_id === $request->user()->id, 403);
        abort_if($careRelationship->status === 'revoked', 422, 'Este convite foi revogado.');
        $careRelationship->update(['status' => 'active', 'accepted_at' => now()]);

        return response()->json($careRelationship->fresh()->load('profile:id,name,type'));
    }

    public function update(Request $request, CareRelationship $careRelationship): JsonResponse
    {
        abort_unless(! \App\Support\PatientAccess::isRestrictedProfile($request) && $careRelationship->profile->owner_user_id === $request->user()->id, 403);
        $data = $request->validate([
            'role' => ['sometimes', 'in:companion,caregiver,professional,tutor'],
            'can_read_profile' => ['sometimes', 'boolean'],
            'can_read_wellbeing' => ['sometimes', 'boolean'],
            'can_manage_treatments' => ['sometimes', 'boolean'],
            'can_administer_doses' => ['sometimes', 'boolean'],
            'can_manage_relationships' => ['sometimes', 'boolean'],
        ]);
        $careRelationship->update($data);

        return response()->json($careRelationship->fresh());
    }

    public function destroy(Request $request, CareRelationship $careRelationship): JsonResponse
    {
        abort_unless(
            (! \App\Support\PatientAccess::isRestrictedProfile($request) && $careRelationship->profile->owner_user_id === $request->user()->id)
                || $careRelationship->user_id === $request->user()->id,
            403,
        );
        $careRelationship->update(['status' => 'revoked']);

        return response()->json(null, 204);
    }
}
