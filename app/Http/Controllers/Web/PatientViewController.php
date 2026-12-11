<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\DoseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

class PatientViewController extends Controller
{
    public function home(Request $request): View
    {
        $patients = $request->user()->patients()->orderBy('name')->get();
        $activePatient = $patients->firstWhere('id', $request->session()->get('active_patient_id')) ?? $patients->first();
        $medications = $activePatient?->medications()->with('currentDoseLogs')->orderBy('id')->get()
            ->sortBy('scheduled_at')->values() ?? collect();

        return view('patient.home', [
            'patients' => $patients,
            'activePatient' => $activePatient,
            'medications' => $medications,
            'pending' => $medications->where('status', '!=', 'confirmed')->values(),
        ]);
    }

    public function confirmDose(Request $request, string $medication, DoseService $doses): RedirectResponse
    {
        $data = $request->validate(['scheduled_date' => ['nullable', 'date_format:Y-m-d']]);
        try {
            $dose = $doses->confirm($request->user(), $medication, $data['scheduled_date'] ?? null);
        } catch (HttpExceptionInterface $exception) {
            if ($exception->getStatusCode() !== 409) {
                throw $exception;
            }

            return back()->with('status', $exception->getMessage());
        }

        return back()->with('status', "Dose de {$dose->name} confirmada.");
    }

    public function postponeDose(Request $request, string $medication, DoseService $doses): RedirectResponse
    {
        $data = $request->validate(['scheduled_date' => ['nullable', 'date_format:Y-m-d']]);
        try {
            $dose = $doses->postpone($request->user(), $medication, $data['scheduled_date'] ?? null);
        } catch (HttpExceptionInterface $exception) {
            if ($exception->getStatusCode() !== 409) {
                throw $exception;
            }

            return back()->with('status', $exception->getMessage());
        }

        return back()->with('status', "Dose de {$dose->name} adiada para {$dose->scheduled_at->format('d/m H:i')}.");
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
