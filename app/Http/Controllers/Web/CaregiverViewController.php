<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMedicationRequest;
use App\Http\Requests\StorePatientRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class CaregiverViewController extends Controller
{
    public function dashboard(Request $request): View
    {
        return view('caregiver.dashboard', $this->data($request));
    }

    public function patients(Request $request): View
    {
        return view('caregiver.patients', $this->data($request));
    }

    public function agenda(Request $request): View
    {
        return view('caregiver.agenda', $this->data($request));
    }

    public function selectPatient(Request $request): RedirectResponse
    {
        $data = $request->validate(['patient_id' => ['required', 'integer']]);
        $patient = $request->user()->patients()->findOrFail($data['patient_id']);
        $request->session()->put('active_patient_id', $patient->id);

        return back()->with('status', 'Paciente selecionado.');
    }

    public function storePatient(StorePatientRequest $request): RedirectResponse
    {
        $patient = $request->user()->patients()->create($request->validated());
        $request->session()->put('active_patient_id', $patient->id);

        return redirect()->route('caregiver.patients')->with('status', 'Paciente cadastrado com sucesso.');
    }

    public function storeMedication(StoreMedicationRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $patient = $request->user()->patients()->findOrFail($data['patient_id']);
        unset($data['patient_id']);
        $patient->medications()->create($data);
        $request->session()->put('active_patient_id', $patient->id);

        return redirect()->route('caregiver.agenda')->with('status', 'Medicamento cadastrado com sucesso.');
    }

    private function data(Request $request): array
    {
        $patients = $request->user()->patients()->with(['medications' => fn ($query) => $query->with('currentDoseLogs')->orderBy('id')])->orderBy('name')->get();
        foreach ($patients as $patient) {
            $patient->setRelation('medications', $patient->medications->sortBy('scheduled_at')->values());
        }
        $activePatient = $patients->firstWhere('id', $request->session()->get('active_patient_id')) ?? $patients->first();

        return [
            'patients' => $patients,
            'activePatient' => $activePatient,
            'medications' => $activePatient?->medications ?? collect(),
        ];
    }
}
