<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MedicationController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\CareRelationshipController;
use App\Http\Controllers\HealthProfileController;
use App\Http\Controllers\TreatmentController;
use App\Http\Controllers\DoseOccurrenceController;
use App\Http\Controllers\WellbeingController;
use App\Http\Controllers\NotificationPreferenceController;
use App\Http\Controllers\TreatmentPermissionController;
use App\Http\Controllers\TreatmentReportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('patient/login', [AuthController::class, 'patientLogin'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('user', [AuthController::class, 'me']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::apiResource('health-profiles', HealthProfileController::class)->parameters(['health-profiles' => 'healthProfile']);
    Route::post('health-profiles/{healthProfile}/access', [HealthProfileController::class, 'access']);
    Route::get('relationships', [CareRelationshipController::class, 'index']);
    Route::post('health-profiles/{healthProfile}/relationships', [CareRelationshipController::class, 'store']);
    Route::patch('relationships/{careRelationship}/accept', [CareRelationshipController::class, 'accept']);
    Route::patch('relationships/{careRelationship}', [CareRelationshipController::class, 'update']);
    Route::delete('relationships/{careRelationship}', [CareRelationshipController::class, 'destroy']);
    Route::apiResource('treatments', TreatmentController::class)->except(['destroy']);
    Route::get('treatments/{treatment}/report', [TreatmentReportController::class, 'show']);
    Route::post('treatments/{treatment}/permissions', [TreatmentPermissionController::class, 'store']);
    Route::patch('treatment-permissions/{treatmentPermission}', [TreatmentPermissionController::class, 'update']);
    Route::delete('treatment-permissions/{treatmentPermission}', [TreatmentPermissionController::class, 'destroy']);
    Route::get('dose-occurrences', [DoseOccurrenceController::class, 'index']);
    Route::patch('dose-occurrences/{doseOccurrence}/record', [DoseOccurrenceController::class, 'record']);
    Route::get('wellbeing', [WellbeingController::class, 'index']);
    Route::post('wellbeing', [WellbeingController::class, 'store']);
    Route::get('notification-preferences', [NotificationPreferenceController::class, 'show']);
    Route::patch('notification-preferences', [NotificationPreferenceController::class, 'update']);
    Route::post('patients/{patient}/access', [PatientController::class, 'generateAccess']);
    Route::apiResource('patients', PatientController::class);
    Route::apiResource('medications', MedicationController::class);
    Route::patch('medications/{medication}/confirm', [MedicationController::class, 'confirmDose']);
    Route::patch('medications/{medication}/postpone', [MedicationController::class, 'postponeDose']);
});
