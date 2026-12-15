<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Medication extends Model
{
    protected $fillable = ['patient_id', 'treatment_id', 'name', 'dosage', 'schedule_time', 'schedule_times', 'instructions', 'color'];

    protected function casts(): array
    {
        return ['schedule_times' => 'array'];
    }

    /** @return BelongsTo<Patient, $this> */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /** @return BelongsTo<Treatment, $this> */
    public function treatment(): BelongsTo
    {
        return $this->belongsTo(Treatment::class);
    }

    /** @return HasMany<DoseLog, $this> */
    public function doseLogs(): HasMany
    {
        return $this->hasMany(DoseLog::class);
    }

    /** @return HasMany<DoseOccurrence, $this> */
    public function occurrences(): HasMany
    {
        return $this->hasMany(DoseOccurrence::class);
    }
}
