<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Medication extends Model
{
    protected $fillable = ['name', 'dosage', 'schedule_time', 'instructions'];

    protected $appends = ['scheduled_at'];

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

    /** @return HasMany<DoseLog, $this> */
    public function currentDoseLogs(): HasMany
    {
        return $this->doseLogs()->where('scheduled_date', now()->toDateString())->latest('id');
    }

    public function getStatusAttribute(): string
    {
        return $this->currentDoseLogs->first()?->status ?? 'pending';
    }

    public function getScheduledAtAttribute(): Carbon
    {
        return $this->currentDoseLogs->first()?->scheduled_at
            ?? now()->startOfDay()->setTimeFromTimeString($this->schedule_time);
    }
}
