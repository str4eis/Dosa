<?php

namespace App\Support;

use App\Models\Patient;
use App\Models\HealthProfile;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

class PatientAccess
{
    public static function patientId(Request $request): ?int
    {
        $token = $request->user()?->currentAccessToken();
        if (! $token instanceof PersonalAccessToken) {
            return null;
        }

        foreach ((array) $token->abilities as $ability) {
            if (is_string($ability) && str_starts_with($ability, 'patient:')) {
                return (int) substr($ability, 8);
            }
        }

        return null;
    }

    public static function patient(Request $request): ?Patient
    {
        $id = self::patientId($request);

        return $id ? Patient::find($id) : null;
    }

    public static function profileId(Request $request): ?int
    {
        $token = $request->user()?->currentAccessToken();
        if (! $token instanceof PersonalAccessToken) return null;
        foreach ((array) $token->abilities as $ability) {
            if (is_string($ability) && str_starts_with($ability, 'profile:')) return (int) substr($ability, 8);
        }
        return null;
    }

    public static function profile(Request $request): ?HealthProfile
    {
        $id = self::profileId($request);
        return $id ? HealthProfile::find($id) : null;
    }

    public static function isRestrictedProfile(Request $request): bool
    {
        return self::profileId($request) !== null;
    }
}
