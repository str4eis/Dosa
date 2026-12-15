<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TreatmentPermission extends Model
{
    protected $fillable = ['treatment_id', 'user_id', 'can_read', 'can_administer', 'can_write'];

    protected function casts(): array
    {
        return ['can_read' => 'boolean', 'can_administer' => 'boolean', 'can_write' => 'boolean'];
    }

    /** @return BelongsTo<Treatment, $this> */
    public function treatment(): BelongsTo
    {
        return $this->belongsTo(Treatment::class);
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
