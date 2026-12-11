<?php

use App\Http\Controllers\Web\AuthController;
use App\Http\Controllers\Web\CaregiverViewController;
use App\Http\Controllers\Web\PatientViewController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome')->name('welcome');
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'loginForm'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::get('/cadastro', [AuthController::class, 'registerForm'])->name('register');
    Route::post('/cadastro', [AuthController::class, 'register'])->middleware('throttle:10,1');
});
Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/paciente/home', [PatientViewController::class, 'home'])->name('patient.home');
    Route::patch('/paciente/doses/{medication}/confirmar', [PatientViewController::class, 'confirmDose'])->name('patient.confirm');
    Route::patch('/paciente/doses/{medication}/adiar', [PatientViewController::class, 'postponeDose'])->name('patient.postpone');
    Route::patch('/acessibilidade', [PatientViewController::class, 'accessibility'])->name('accessibility');
    Route::get('/cuidador/dashboard', [CaregiverViewController::class, 'dashboard'])->name('caregiver.dashboard');
    Route::get('/cuidador/pacientes', [CaregiverViewController::class, 'patients'])->name('caregiver.patients');
    Route::post('/cuidador/pacientes', [CaregiverViewController::class, 'storePatient'])->name('caregiver.patients.store');
    Route::post('/cuidador/paciente-ativo', [CaregiverViewController::class, 'selectPatient'])->name('caregiver.patient.select');
    Route::get('/cuidador/agenda', [CaregiverViewController::class, 'agenda'])->name('caregiver.agenda');
    Route::post('/cuidador/medicamentos', [CaregiverViewController::class, 'storeMedication'])->name('caregiver.medications.store');
});
