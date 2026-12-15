<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Medication extends Model
{
    protected $fillable = ['name', 'dosage', 'schedule_time', 'instructions', 'color'];

    /** @return BelongsTo<Patient, $this> */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /** @return HasMany<DoseLog, $this> */
    public function doseLogs(): HasMany
    {
        return $this->hasMany(DoseLog::class);
    }
}
