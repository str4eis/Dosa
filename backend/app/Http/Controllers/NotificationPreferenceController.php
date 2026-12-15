<?php

namespace App\Http\Controllers;

use App\Models\NotificationPreference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationPreferenceController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($this->preferences($request));
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'reminder_enabled' => ['sometimes', 'boolean'],
            'overdue_enabled' => ['sometimes', 'boolean'],
            'caregiver_confirmations' => ['sometimes', 'boolean'],
            'wellbeing_prompt' => ['sometimes', 'boolean'],
            'web_push_enabled' => ['sometimes', 'boolean'],
        ]);
        $preferences = NotificationPreference::updateOrCreate(['user_id' => $request->user()->id], $data);

        return response()->json($preferences);
    }

    private function preferences(Request $request): NotificationPreference
    {
        return NotificationPreference::firstOrCreate(
            ['user_id' => $request->user()->id],
            [
                'reminder_enabled' => true, 'overdue_enabled' => true,
                'caregiver_confirmations' => true, 'wellbeing_prompt' => true,
                'web_push_enabled' => false,
            ],
        );
    }
}
