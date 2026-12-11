@extends('layouts.caregiver')
@section('title', 'Meus pacientes - DOSA')
@section('caregiver-content')
<main class="caregiver-content-page">
    <div class="content-page-header"><div><span class="page-kicker">Gestão familiar</span><h1>Meus Pacientes</h1><p>Acompanhe pacientes e medicamentos cadastrados.</p></div></div>
    <details class="card login-card form-panel" id="novo-paciente" {{ $errors->any() ? 'open' : '' }}>
        <summary class="btn btn-primary"><x-icon name="plus" /> Novo paciente</summary>
        <form method="POST" action="{{ route('caregiver.patients.store') }}">
            @csrf
            <label>Nome<input name="name" value="{{ old('name') }}" required maxlength="255"></label>
            <label>Idade (opcional)<input name="age" type="number" min="0" max="130" value="{{ old('age') }}"></label>
            <label>Telefone (opcional)<input name="phone" type="tel" maxlength="32" value="{{ old('phone') }}"></label>
            <button type="submit" class="btn btn-primary">Salvar paciente</button>
        </form>
    </details>
    <div class="patients-detailed-grid">
        @forelse ($patients as $patient)
            @php
                $patientMeds = $patient->medications;
                $next = $patientMeds->firstWhere('status', '!=', 'confirmed');
                $percentage = $patientMeds->count() ? round($patientMeds->where('status', 'confirmed')->count() / $patientMeds->count() * 100) : null;
            @endphp
            <article class="card card-accent-brand patient-detail-card">
                <div class="patient-card-heading"><span class="avatar">{{ mb_strtoupper(mb_substr($patient->name, 0, 1)) }}</span><div><h2>{{ $patient->name }}</h2><p>{{ $patient->age === null ? 'Idade não informada' : $patient->age.' anos' }}</p></div><span class="badge badge-{{ $next ? 'warning' : 'success' }}">{{ $next ? 'Dose pendente' : 'Sem dose pendente' }}</span></div>
                <div class="patient-stats"><div><span>Confirmações registradas</span><strong>{{ $percentage === null ? '—' : $percentage.'%' }}</strong></div><div><span>Medicamentos</span><strong>{{ $patientMeds->count() }}</strong></div></div>
                <div class="next-patient-dose"><span>Próxima dose</span><strong>{{ $next ? $next->scheduled_at->format($next->scheduled_at->isToday() ? 'H:i' : 'd/m H:i').' '.$next->name : 'Nenhuma' }}</strong></div>
                <form method="POST" action="{{ route('caregiver.patient.select') }}">@csrf<input type="hidden" name="patient_id" value="{{ $patient->id }}"><button class="btn btn-secondary" type="submit">{{ $activePatient?->id === $patient->id ? 'Paciente selecionado' : 'Selecionar paciente' }}</button></form>
            </article>
        @empty
            <p>Nenhum paciente cadastrado. Use Novo paciente para começar.</p>
        @endforelse
    </div>
</main>
@endsection
