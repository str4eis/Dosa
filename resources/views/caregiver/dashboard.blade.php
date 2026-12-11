@extends('layouts.caregiver')
@section('title', 'Resumo clínico - DOSA')
@section('caregiver-content')
@php
    $confirmed = $medications->where('status', 'confirmed')->count();
    $percentage = $medications->count() ? round($confirmed / $medications->count() * 100) : null;
    $next = $medications->firstWhere('status', '!=', 'confirmed');
@endphp
<main class="caregiver-main">
    <section class="summary-section">
        <div class="section-row"><div><span class="page-kicker">Visão geral</span><h1>Resumo do ciclo de hoje</h1></div><span>Protótipo de apoio</span></div>
        <div class="summary-grid">
            <div class="card"><div class="summary-label">Confirmações de hoje <x-icon name="check" /></div><strong class="metric">{{ $percentage === null ? '—' : $percentage.'%' }}</strong><p>Percentual das doses do ciclo atual confirmadas; não é uma medida clínica de adesão.</p></div>
            <div class="card"><div class="summary-label">Medicamentos <x-icon name="calendar" /></div><strong class="metric">{{ $confirmed }}/{{ $medications->count() }}</strong><div class="progress"><span style="width: {{ $percentage ?? 0 }}%"></span></div><p>Próxima dose: <strong>{{ $next ? $next->scheduled_at->format($next->scheduled_at->isToday() ? 'H:i' : 'd/m H:i') : 'Nenhuma' }}</strong></p></div>
            <div class="card stock-summary"><div class="summary-label">Pacientes ativos <x-icon name="users" /></div><strong class="metric">{{ $patients->count() }}</strong><p class="summary-note">Pacientes cadastrados nesta conta.</p></div>
        </div>
    </section>
    <section class="schedule-section"><div class="section-row"><div><h2>Status dos medicamentos</h2><p>{{ $activePatient?->name ?? 'Cadastre um paciente para começar.' }}</p></div><a class="btn btn-secondary" href="{{ route('caregiver.agenda') }}">Ver agenda</a></div>
        <div class="schedule-list">@forelse ($medications as $medication)<x-medication-row :medication="$medication" />@empty<p>Nenhum medicamento cadastrado.</p>@endforelse</div>
    </section>
    <aside class="management-panel"><h2>Pacientes acompanhados</h2><div class="patient-mini-list">
        @forelse ($patients as $patient)<div class="card"><span class="avatar">{{ mb_strtoupper(mb_substr($patient->name, 0, 1)) }}</span><div><strong>{{ $patient->name }}</strong><small>{{ $patient->age === null ? 'Idade não informada' : $patient->age.' anos' }}</small></div></div>@empty<p>Nenhum paciente cadastrado.</p>@endforelse
        </div><div class="card stock-alert-card"><p>Protótipo de apoio: não envia lembretes nem substitui orientação profissional.</p></div><a class="btn btn-primary" href="{{ route('caregiver.patients') }}">Gerenciar pacientes</a>
    </aside>
</main>
@endsection
