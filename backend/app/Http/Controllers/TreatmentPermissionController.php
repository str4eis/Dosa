<?php

namespace App\Http\Controllers;

use App\Models\Treatment;
use App\Models\TreatmentPermission;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TreatmentPermissionController extends Controller
{
    public function store(Request $request, Treatment $treatment): JsonResponse
    {
        $this->authorizeOwner($request, $treatment);
        $data = $this->validated($request);
        $user = User::where('email', $data['email'])->firstOrFail();
        abort_if($user->id === $request->user()->id, 422, 'O proprietário já tem acesso completo.');
        $permission = TreatmentPermission::updateOrCreate(
            ['treatment_id' => $treatment->id, 'user_id' => $user->id],
            ['can_read' => $data['can_read'] ?? true, 'can_administer' => $data['can_administer'] ?? false, 'can_write' => $data['can_write'] ?? false],
        );

        return response()->json($permission->load('user:id,name,email'), 201);
    }

    public function update(Request $request, TreatmentPermission $treatmentPermission): JsonResponse
    {
        $this->authorizeOwner($request, $treatmentPermission->treatment);
        $data = $request->validate([
            'can_read' => ['sometimes', 'boolean'], 'can_administer' => ['sometimes', 'boolean'], 'can_write' => ['sometimes', 'boolean'],
        ]);
        $treatmentPermission->update($data);

        return response()->json($treatmentPermission->fresh()->load('user:id,name,email'));
    }

    public function destroy(Request $request, TreatmentPermission $treatmentPermission): JsonResponse
    {
        $this->authorizeOwner($request, $treatmentPermission->treatment);
        $treatmentPermission->delete();

        return response()->json(null, 204);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'can_read' => ['sometimes', 'boolean'], 'can_administer' => ['sometimes', 'boolean'], 'can_write' => ['sometimes', 'boolean'],
        ]);
    }

    private function authorizeOwner(Request $request, Treatment $treatment): void
    {
        abort_unless(! \App\Support\PatientAccess::isRestrictedProfile($request) && $treatment->profile->owner_user_id === $request->user()->id, 403);
    }
}
