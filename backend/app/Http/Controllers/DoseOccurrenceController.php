<?php

namespace App\Http\Controllers;

use App\Models\DoseOccurrence;
use App\Models\Medication;
use App\Support\PatientAccess;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DoseOccurrenceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $date = CarbonImmutable::parse($request->query('from', $request->query('date', now()->toDateString())))->startOfDay();
        $end = CarbonImmutable::parse($request->query('to', $date->toDateString()))->endOfDay();
        abort_if($date->diffInDays($end) > 31, 422, 'O período máximo é de 31 dias.');
        $patientId = PatientAccess::patientId($request);
        $profileId = PatientAccess::profileId($request);
        $medications = Medication::query()
            ->where(function (Builder $query) use ($request) {
                $query->whereHas('patient', fn (Builder $patient) => $patient->where('user_id', $request->user()->id))
                    ->orWhereHas('treatment.profile', fn (Builder $profile) => $profile
                        ->where('owner_user_id', $request->user()->id)
                        ->orWhereHas('relationships', fn (Builder $relationship) => $relationship
                            ->where('user_id', $request->user()->id)->where('status', 'active')->where('can_read_profile', true)));
            })
            ->when($patientId !== null, fn (Builder $query) => $query->where('patient_id', $patientId))
            ->when($profileId !== null, fn (Builder $query) => $query->whereHas('treatment', fn (Builder $treatment) => $treatment->where('health_profile_id', $profileId)))
            ->with('treatment.profile:id,name,type')->get();

        for ($day = $date; $day->lte($end); $day = $day->addDay()) {
            foreach ($medications as $medication) {
                $times = $medication->schedule_times ?: array_filter([$medication->schedule_time]);
                foreach ($times as $time) {
                    [$hour, $minute] = array_map('intval', explode(':', $time));
                    $scheduled = $day->setTime($hour, $minute);
                    DoseOccurrence::firstOrCreate(
                        ['medication_id' => $medication->id, 'scheduled_for' => $scheduled],
                        ['treatment_id' => $medication->treatment_id, 'status' => $scheduled->isPast() ? 'overdue' : 'scheduled'],
                    );
                }
            }
        }

        return response()->json(DoseOccurrence::query()
            ->whereBetween('scheduled_for', [$date, $end])
            ->whereHas('medication', fn (Builder $medication) => $medication->whereIn('id', $medications->modelKeys()))
            ->with(['medication:id,name,dosage,instructions,color', 'recorder:id,name'])
            ->orderBy('scheduled_for')->get());
    }

    public function record(Request $request, DoseOccurrence $doseOccurrence): JsonResponse
    {
        abort_unless($this->canAdminister($request, $doseOccurrence), 403);
        $data = $request->validate([
            'status' => ['sometimes', 'in:taken,skipped'],
            'taken_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);
        $status = $data['status'] ?? 'taken';
        $doseOccurrence->update([
            'status' => $status,
            'taken_at' => $status === 'taken' ? ($data['taken_at'] ?? now()) : null,
            'recorded_at' => now(),
            'recorded_by' => $request->user()->id,
            'notes' => $data['notes'] ?? $doseOccurrence->notes,
        ]);

        return response()->json($doseOccurrence->fresh()->load(['medication:id,name,dosage', 'recorder:id,name']));
    }

    private function canAdminister(Request $request, DoseOccurrence $occurrence): bool
    {
        $treatment = $occurrence->treatment;
        if (! $treatment) {
            return $occurrence->medication->patient?->user_id === $request->user()->id;
        }

        return $treatment->profile->owner_user_id === $request->user()->id
            || $treatment->permissions()->where('user_id', $request->user()->id)
                ->where('can_administer', true)->exists()
            || $treatment->profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_administer_doses', true)->exists();
    }
}
