<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareRelationship extends Model
{
    protected $fillable = [
        'health_profile_id', 'user_id', 'invited_by', 'role', 'status',
        'can_read_profile', 'can_read_wellbeing', 'can_manage_treatments',
        'can_administer_doses', 'can_manage_relationships', 'accepted_at',
    ];

    protected function casts(): array
    {
        return [
            'can_read_profile' => 'boolean', 'can_read_wellbeing' => 'boolean',
            'can_manage_treatments' => 'boolean', 'can_administer_doses' => 'boolean',
            'can_manage_relationships' => 'boolean', 'accepted_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<HealthProfile, $this> */
    public function profile(): BelongsTo
    {
        return $this->belongsTo(HealthProfile::class, 'health_profile_id');
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<User, $this> */
    public function inviter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }
}
