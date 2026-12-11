<?php

namespace App\Services;

use App\Models\Medication;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class DoseService
{
    public function confirm(User $user, string $id): Medication
    {
        return DB::transaction(function () use ($user, $id) {
            $medication = $this->owned($user)->lockForUpdate()->findOrFail($id);
            abort_if($medication->status === 'confirmed', 409, 'Dose já confirmada.');
            $medication->status = 'confirmed';
            $medication->save();
            $medication->doseLogs()->create([
                'patient_id' => $medication->patient_id,
                'status' => 'confirmed',
                'taken_at' => now(),
            ]);

            return $medication;
        });
    }

    public function postpone(User $user, string $id): Medication
    {
        return DB::transaction(function () use ($user, $id) {
            $medication = $this->owned($user)->lockForUpdate()->findOrFail($id);
            abort_if($medication->status === 'confirmed', 409, 'Uma dose confirmada não pode ser adiada.');
            $medication->schedule_time = Carbon::createFromFormat('!H:i', $medication->schedule_time)
                ->addMinutes(15)->format('H:i');
            $medication->status = 'delayed';
            $medication->save();
            $medication->doseLogs()->create([
                'patient_id' => $medication->patient_id,
                'status' => 'delayed',
                'taken_at' => null,
            ]);

            return $medication;
        });
    }

    private function owned(User $user): Builder
    {
        return Medication::query()->whereHas('patient', fn (Builder $query) => $query->where('user_id', $user->id));
    }
}
