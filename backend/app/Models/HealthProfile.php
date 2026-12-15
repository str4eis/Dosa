<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HealthProfile extends Model
{
    protected $fillable = [
        'owner_user_id', 'legacy_patient_id', 'type', 'name', 'birth_date', 'age', 'species', 'breed',
        'weight', 'is_dependent', 'access_code', 'access_pin_hash',
    ];

    protected $hidden = ['access_pin_hash'];

    protected function casts(): array
    {
        return ['birth_date' => 'date', 'weight' => 'decimal:2', 'is_dependent' => 'boolean'];
    }

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    /** @return HasMany<CareRelationship, $this> */
    public function relationships(): HasMany
    {
        return $this->hasMany(CareRelationship::class);
    }

    /** @return HasMany<Treatment, $this> */
    public function treatments(): HasMany
    {
        return $this->hasMany(Treatment::class);
    }

    /** @return HasMany<WellbeingRecord, $this> */
    public function wellbeingRecords(): HasMany
    {
        return $this->hasMany(WellbeingRecord::class);
    }
}
