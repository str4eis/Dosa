<?php

namespace App\Http\Controllers;

use App\Models\HealthProfile;
use App\Models\WellbeingRecord;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WellbeingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'health_profile_id' => ['required', 'integer', 'exists:health_profiles,id'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
        ]);
        $profile = HealthProfile::findOrFail($data['health_profile_id']);
        abort_unless($this->canRead($request, $profile), 404);
        $records = WellbeingRecord::query()->where('health_profile_id', $profile->id)
            ->when($data['from'] ?? null, fn (Builder $query, string $from) => $query->whereDate('recorded_for', '>=', $from))
            ->when($data['to'] ?? null, fn (Builder $query, string $to) => $query->whereDate('recorded_for', '<=', $to))
            ->with('recorder:id,name')->orderBy('recorded_for')->get();

        return response()->json($records);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'health_profile_id' => ['required', 'integer', 'exists:health_profiles,id'],
            'recorded_for' => ['required', 'date'],
            'mood' => ['required', 'integer', 'min:1', 'max:5'],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);
        $profile = HealthProfile::findOrFail($data['health_profile_id']);
        abort_unless($this->canRead($request, $profile), 403);
        $record = WellbeingRecord::where('health_profile_id', $profile->id)
            ->whereDate('recorded_for', $data['recorded_for'])->first();
        if ($record) {
            $record->update(['recorded_by' => $request->user()->id, 'mood' => $data['mood'], 'note' => $data['note'] ?? null]);
        } else {
            $record = WellbeingRecord::create([
                'health_profile_id' => $profile->id, 'recorded_by' => $request->user()->id,
                'recorded_for' => $data['recorded_for'], 'mood' => $data['mood'], 'note' => $data['note'] ?? null,
            ]);
        }

        return response()->json($record->fresh()->load('recorder:id,name'), 201);
    }

    private function canRead(Request $request, HealthProfile $profile): bool
    {
        return \App\Support\PatientAccess::profileId($request) === $profile->id
            || $profile->owner_user_id === $request->user()->id
            || $profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_read_wellbeing', true)->exists();
    }
}
