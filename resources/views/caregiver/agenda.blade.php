@extends('layouts.caregiver')
@section('title', 'Agenda de medicamentos - DOSA')
@section('caregiver-content')
@php
    $confirmed = $medications->where('status', 'confirmed')->count();
    $percentage = $medications->count() ? round($confirmed / $medications->count() * 100) : null;
@endphp
<main class="caregiver-content-page">
    <div class="content-page-header"><div><span class="page-kicker">Cronograma diário</span><h1>Agenda de medicamentos</h1><p>{{ $activePatient?->name ?? 'Nenhum paciente cadastrado' }}</p></div></div>
    @if ($activePatient)
        <details class="card login-card form-panel" id="nova-rotina" {{ $errors->any() ? 'open' : '' }}>
            <summary class="btn btn-primary"><x-icon name="plus" /> Novo medicamento</summary>
            <form method="POST" action="{{ route('caregiver.medications.store') }}">
                @csrf
                <input type="hidden" name="patient_id" value="{{ $activePatient->id }}">
                <label>Medicamento<input name="name" value="{{ old('name') }}" required maxlength="255"></label>
                <label>Dosagem<input name="dosage" value="{{ old('dosage') }}" required maxlength="255" placeholder="Ex.: 50 mg"></label>
                <label>Horário<input name="schedule_time" type="time" value="{{ old('schedule_time') }}" required></label>
                <label>Instruções (opcional)<input name="instructions" value="{{ old('instructions') }}" maxlength="2000"></label>
                <button class="btn btn-primary" type="submit">Salvar medicamento</button>
            </form>
        </details>
    @else
        <p><a class="btn btn-secondary" href="{{ route('caregiver.patients') }}">Cadastrar paciente</a></p>
    @endif
    <div class="agenda-summary">
        <div class="card"><span>Confirmações registradas</span><strong>{{ $confirmed }} de {{ $medications->count() }} doses tomadas</strong><div class="progress"><span style="width: {{ $percentage ?? 0 }}%"></span></div></div>
        <div class="card"><span>Medicamentos confirmados</span><strong>{{ $percentage === null ? '—' : $percentage.'%' }}</strong><x-icon name="check" /></div>
    </div>
    <section class="agenda-timeline"><h2>Cronograma de hoje</h2><p>Uma dose por medicamento a cada dia. Este protótipo não envia lembretes.</p>@forelse ($medications as $medication)<x-medication-row :medication="$medication" />@empty<p>Nenhum medicamento cadastrado.</p>@endforelse</section>
</main>
@endsection
