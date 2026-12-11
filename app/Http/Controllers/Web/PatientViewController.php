<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\DoseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class PatientViewController extends Controller
{
    public function home(Request $request): View
    {
        $patients = $request->user()->patients()->orderBy('name')->get();
        $activePatient = $patients->firstWhere('id', $request->session()->get('active_patient_id')) ?? $patients->first();
        $medications = $activePatient?->medications()->orderBy('schedule_time')->orderBy('id')->get() ?? collect();

        return view('patient.home', [
            'patients' => $patients,
            'activePatient' => $activePatient,
            'medications' => $medications,
            'pending' => $medications->where('status', '!=', 'confirmed')->values(),
        ]);
    }

    public function confirmDose(Request $request, string $medication, DoseService $doses): RedirectResponse
    {
        $dose = $doses->confirm($request->user(), $medication);

        return back()->with('status', "Dose de {$dose->name} confirmada.");
    }

    public function postponeDose(Request $request, string $medication, DoseService $doses): RedirectResponse
    {
        $dose = $doses->postpone($request->user(), $medication);

        return back()->with('status', "Dose de {$dose->name} adiada para {$dose->schedule_time}.");
    }

    public function accessibility(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'font_scale' => ['required', Rule::in(['normal', 'large', 'xlarge'])],
            'high_contrast' => ['required', 'boolean'],
        ]);
        $request->session()->put('accessibility', $data);

        return back()->with('status', 'Preferências de acessibilidade atualizadas.');
    }
}
