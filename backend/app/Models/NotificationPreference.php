<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationPreference extends Model
{
    protected $fillable = ['user_id', 'reminder_enabled', 'overdue_enabled', 'caregiver_confirmations', 'wellbeing_prompt', 'web_push_enabled'];

    protected function casts(): array
    {
        return ['reminder_enabled' => 'boolean', 'overdue_enabled' => 'boolean', 'caregiver_confirmations' => 'boolean', 'wellbeing_prompt' => 'boolean', 'web_push_enabled' => 'boolean'];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
