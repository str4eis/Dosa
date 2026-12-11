<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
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

    public function storePatient(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'age' => ['nullable', 'integer', 'min:0', 'max:130'],
            'phone' => ['nullable', 'string', 'max:32'],
            'user_id' => ['prohibited'],
        ]);
        $patient = $request->user()->patients()->create($data);
        $request->session()->put('active_patient_id', $patient->id);

        return redirect()->route('caregiver.patients')->with('status', 'Paciente cadastrado com sucesso.');
    }

    public function storeMedication(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer'],
            'name' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:255'],
            'schedule_time' => ['required', 'date_format:H:i'],
            'instructions' => ['nullable', 'string', 'max:2000'],
            'status' => ['prohibited'],
        ]);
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
