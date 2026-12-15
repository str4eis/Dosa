<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Treatment extends Model
{
    protected $fillable = [
        'health_profile_id', 'created_by', 'name', 'purpose', 'start_date', 'end_date',
        'status', 'notes',
    ];

    protected function casts(): array
    {
        return ['start_date' => 'date', 'end_date' => 'date'];
    }

    /** @return BelongsTo<HealthProfile, $this> */
    public function profile(): BelongsTo
    {
        return $this->belongsTo(HealthProfile::class, 'health_profile_id');
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<TreatmentPermission, $this> */
    public function permissions(): HasMany
    {
        return $this->hasMany(TreatmentPermission::class);
    }

    /** @return HasMany<Medication, $this> */
    public function medications(): HasMany
    {
        return $this->hasMany(Medication::class);
    }

    /** @return HasMany<TreatmentVersion, $this> */
    public function versions(): HasMany
    {
        return $this->hasMany(TreatmentVersion::class);
    }
}
