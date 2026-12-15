<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WellbeingRecord extends Model
{
    protected $fillable = ['health_profile_id', 'recorded_by', 'recorded_for', 'mood', 'note'];

    protected function casts(): array
    {
        return ['recorded_for' => 'date', 'mood' => 'integer'];
    }

    /** @return BelongsTo<HealthProfile, $this> */
    public function profile(): BelongsTo
    {
        return $this->belongsTo(HealthProfile::class, 'health_profile_id');
    }

    /** @return BelongsTo<User, $this> */
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
