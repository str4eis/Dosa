<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\View\View;

class AuthController extends Controller
{
    public function loginForm(): View
    {
        return view('auth.login');
    }

    public function registerForm(): View
    {
        return view('auth.register');
    }

    public function login(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'mode' => ['required', Rule::in(['patient', 'caregiver'])],
        ]);

        if (! Auth::attempt(['email' => $data['email'], 'password' => $data['password']])) {
            return back()->withErrors(['email' => 'Credenciais inválidas.'])->onlyInput('email', 'mode');
        }

        $request->session()->regenerate();
        $request->session()->forget('active_patient_id');

        return redirect()->intended($data['mode'] === 'patient' ? route('patient.home') : route('caregiver.dashboard'));
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::min(8)],
            'mode' => ['required', Rule::in(['patient', 'caregiver'])],
        ]);
        $user = User::create(collect($data)->only(['name', 'email', 'password'])->all());
        Auth::login($user);
        $request->session()->regenerate();
        $request->session()->forget('active_patient_id');

        return redirect()->route($data['mode'] === 'patient' ? 'patient.home' : 'caregiver.dashboard')
            ->with('status', 'Conta criada com sucesso. Cadastre um paciente para começar.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('welcome')->with('status', 'Sessão encerrada.');
    }
}
