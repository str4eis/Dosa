<?php

namespace App\Http\Controllers;

use App\Models\DoseOccurrence;
use App\Models\Treatment;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TreatmentReportController extends Controller
{
    public function show(Request $request, Treatment $treatment): JsonResponse
    {
        abort_unless($this->canRead($request, $treatment), 404);
        $from = CarbonImmutable::parse($request->query('from', $treatment->start_date?->toDateString() ?? now()->subDays(30)->toDateString()))->startOfDay();
        $to = CarbonImmutable::parse($request->query('to', now()->toDateString()))->endOfDay();
        abort_if($from->gt($to) || $from->diffInDays($to) > 366, 422, 'Período inválido ou maior que um ano.');

        $occurrences = DoseOccurrence::where('treatment_id', $treatment->id)
            ->whereBetween('scheduled_for', [$from, $to])
            ->with(['medication:id,name,dosage', 'recorder:id,name'])
            ->orderBy('scheduled_for')->get();
        $taken = $occurrences->where('status', 'taken')->count();

        return response()->json([
            'treatment' => $treatment->load(['profile:id,name,type', 'author:id,name']),
            'period' => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
            'summary' => [
                'scheduled' => $occurrences->count(), 'taken' => $taken,
                'pending' => $occurrences->whereIn('status', ['scheduled', 'overdue'])->count(),
                'skipped' => $occurrences->where('status', 'skipped')->count(),
                'adherence' => $occurrences->count() ? round($taken * 100 / $occurrences->count()) : null,
            ],
            'occurrences' => $occurrences,
            'wellbeing' => $treatment->profile->wellbeingRecords()
                ->whereDate('recorded_for', '>=', $from->toDateString())
                ->whereDate('recorded_for', '<=', $to->toDateString())
                ->with('recorder:id,name')->orderBy('recorded_for')->get(),
            'versions' => $treatment->versions()->with('author:id,name')->orderBy('created_at')->get(),
        ]);
    }

    private function canRead(Request $request, Treatment $treatment): bool
    {
        return \App\Support\PatientAccess::profileId($request) === $treatment->profile->id
            || $treatment->profile->owner_user_id === $request->user()->id
            || $treatment->permissions()->where('user_id', $request->user()->id)->where('can_read', true)->exists()
            || $treatment->profile->relationships()->where('user_id', $request->user()->id)
                ->where('status', 'active')->where('can_read_profile', true)->exists();
    }
}
