<?php

namespace App\Services;

use App\Models\Medication;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class DoseService
{
    public function confirm(User $user, string $id, ?string $scheduledDate = null): Medication
    {
        return DB::transaction(function () use ($user, $id, $scheduledDate) {
            $medication = $this->owned($user)->lockForUpdate()->findOrFail($id);
            abort_if($scheduledDate !== null && $scheduledDate !== now()->toDateString(), 409, 'O ciclo exibido terminou. Confira as doses de hoje.');
            abort_if($medication->status === 'confirmed', 409, 'Dose já confirmada.');
            $medication->doseLogs()->create([
                'patient_id' => $medication->patient_id,
                'status' => 'confirmed',
                'taken_at' => now(),
                'scheduled_date' => now()->toDateString(),
                'scheduled_at' => $medication->scheduled_at,
            ]);
            $medication->unsetRelation('currentDoseLogs');

            return $medication;
        });
    }

    public function postpone(User $user, string $id, ?string $scheduledDate = null): Medication
    {
        return DB::transaction(function () use ($user, $id, $scheduledDate) {
            $medication = $this->owned($user)->lockForUpdate()->findOrFail($id);
            abort_if($scheduledDate !== null && $scheduledDate !== now()->toDateString(), 409, 'O ciclo exibido terminou. Confira as doses de hoje.');
            abort_if($medication->status === 'confirmed', 409, 'Uma dose confirmada não pode ser adiada.');
            abort_if($medication->status === 'delayed', 409, 'Esta dose já foi adiada.');
            $medication->doseLogs()->create([
                'patient_id' => $medication->patient_id,
                'status' => 'delayed',
                'taken_at' => null,
                'scheduled_date' => now()->toDateString(),
                'scheduled_at' => $medication->scheduled_at->copy()->addMinutes(15),
            ]);
            $medication->unsetRelation('currentDoseLogs');

            return $medication;
        });
    }

    private function owned(User $user): Builder
    {
        return Medication::query()->whereHas('patient', fn (Builder $query) => $query->where('user_id', $user->id));
    }
}
