<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use App\Models\HealthProfile;
use App\Models\User;
use App\Support\PatientAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::min(8)],
        ]);

        $user = User::create($data);

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('dosa-api')->plainTextToken,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Credenciais inválidas.'], 401);
        }

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('dosa-api')->plainTextToken,
        ]);
    }

    public function patientLogin(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:32'],
            'pin' => ['required', 'string', 'max:12'],
        ]);

        $patient = Patient::where('access_code', Str::upper(trim($data['code'])))->first();
        if ($patient && $patient->access_pin_hash && Hash::check($data['pin'], $patient->access_pin_hash)) {
            $user = $patient->user;
            $token = $user->createToken("patient:{$patient->id}", ["patient:{$patient->id}"])->plainTextToken;
            return response()->json(['token' => $token, 'user' => $user, 'patient' => $patient->only(['id', 'name', 'age'])]);
        }

        $profile = HealthProfile::where('access_code', Str::upper(trim($data['code'])))->first();
        if (! $profile || ! $profile->access_pin_hash || ! Hash::check($data['pin'], $profile->access_pin_hash)) {
            return response()->json(['message' => 'Código ou PIN inválidos.'], 401);
        }
        $user = $profile->owner;
        $token = $user->createToken("profile:{$profile->id}", ["profile:{$profile->id}"])->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
            'patient' => null,
            'profile' => $profile->only(['id', 'name', 'age', 'type', 'species']),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $patient = PatientAccess::patient($request);
        $profile = PatientAccess::profile($request);

        return response()->json([
            'user' => $request->user(),
            'patient' => $patient?->only(['id', 'name', 'age']),
            'profile' => $profile?->only(['id', 'name', 'age', 'type', 'species']),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        } elseif ($request->hasSession()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        } else {
            return response()->json(['message' => 'Nenhuma sessão ativa para encerrar.'], 400);
        }

        return response()->json(['message' => 'Sessão encerrada.']);
    }
}
