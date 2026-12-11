<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DoseLog extends Model
{
    protected $fillable = ['patient_id', 'status', 'taken_at', 'scheduled_date', 'scheduled_at'];

    protected function casts(): array
    {
        return ['taken_at' => 'datetime', 'scheduled_at' => 'datetime'];
    }

    /** @return BelongsTo<Medication, $this> */
    public function medication(): BelongsTo
    {
        return $this->belongsTo(Medication::class);
    }

    /** @return BelongsTo<Patient, $this> */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
