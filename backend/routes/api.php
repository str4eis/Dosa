<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MedicationController;
use App\Http\Controllers\PatientController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('patient/login', [AuthController::class, 'patientLogin'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('user', [AuthController::class, 'me']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('patients/{patient}/access', [PatientController::class, 'generateAccess']);
    Route::apiResource('patients', PatientController::class);
    Route::apiResource('medications', MedicationController::class);
    Route::patch('medications/{medication}/confirm', [MedicationController::class, 'confirmDose']);
    Route::patch('medications/{medication}/postpone', [MedicationController::class, 'postponeDose']);
});
