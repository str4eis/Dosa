@extends('layouts.app')
@section('title', 'Modo paciente - DOSA')
@section('content')
<div class="patient-page">
    <header class="patient-header">
        <div><x-logo /><span><i></i> Modo paciente</span></div>
        <div class="nav-actions"><a class="btn btn-secondary" href="{{ route('caregiver.dashboard') }}">Cuidador</a><form method="POST" action="{{ route('logout') }}">@csrf<button class="btn btn-ghost" type="submit">Sair</button></form></div>
    </header>
    <main class="patient-main">
        @if ($patients->count() > 1)
            <x-patient-selector :patients="$patients" :active-patient="$activePatient" />
        @endif
        <section class="card greeting-card">
            <div class="date-row"><span class="badge badge-info"><x-icon name="calendar" /> {{ now()->locale('pt_BR')->translatedFormat('l, d \d\e F') }}</span><strong>{{ now()->format('H:i') }}</strong></div>
            <h1>Olá{{ $activePatient ? ',' : '!' }} @if($activePatient)<span>{{ $activePatient->name }}!</span>@endif</h1>
            <p>Tudo pronto para cuidar da sua saúde hoje.</p>
        </section>
        @if ($pending->isNotEmpty())
            @php($currentDose = $pending[0])
            <section class="card card-accent-brand current-dose-card">
                <div class="dose-status"><span class="badge badge-warning"><x-icon name="clock" /> {{ $currentDose->status === 'delayed' ? 'DOSE ADIADA' : 'PRÓXIMA DOSE' }}</span><strong>{{ $currentDose->scheduled_at->format($currentDose->scheduled_at->isToday() ? 'H:i' : 'd/m H:i') }}</strong></div>
                <div class="dose-identification"><div class="dose-photo"><x-icon name="pill" /></div><h2>{{ $currentDose->name }}</h2><strong>{{ $currentDose->dosage }}</strong></div>
                @if($currentDose->instructions)<div class="instruction-box"><x-icon name="info" /><p>{{ $currentDose->instructions }}</p></div>@endif
                <div class="patient-actions">
                    <form method="POST" action="{{ route('patient.confirm', $currentDose->id) }}">@csrf @method('PATCH')<input type="hidden" name="scheduled_date" value="{{ now()->toDateString() }}"><button class="btn btn-primary" type="submit"><x-icon name="check" /> TOMEI MEU REMÉDIO</button></form>
                    @if ($currentDose->status === 'delayed')
                        <p>Esta dose já foi adiada por 15 minutos.</p>
                    @else
                        <form method="POST" action="{{ route('patient.postpone', $currentDose->id) }}">@csrf @method('PATCH')<input type="hidden" name="scheduled_date" value="{{ now()->toDateString() }}"><button class="btn btn-secondary" type="submit"><x-icon name="clock" /> Adiar por 15 minutos</button></form>
                    @endif
                </div>
            </section>
            @if ($pending->count() > 1)
                <section class="next-dose"><div class="section-row"><h2>Próxima dose</h2></div><div class="card next-dose-card"><span class="icon-tile"><x-icon name="pill" /></span><div><strong>{{ $pending[1]->scheduled_at->format($pending[1]->scheduled_at->isToday() ? 'H:i' : 'd/m H:i') }}</strong><h3>{{ $pending[1]->name }} {{ $pending[1]->dosage }}</h3><p>{{ $pending[1]->instructions }}</p></div></div></section>
            @endif
        @else
            <section class="card card-accent-success current-dose-card"><h2>{{ ! $activePatient ? 'Nenhum paciente cadastrado' : ($medications->isNotEmpty() ? 'Nenhuma dose pendente' : 'Nenhum medicamento cadastrado') }}</h2><p>Use o painel do cuidador para organizar a rotina.</p></section>
        @endif
        <section class="card setting-card" id="acessibilidade">
            <div class="setting-heading"><span class="icon-tile"><x-icon name="settings" /></span><div><h2>Acessibilidade</h2><p>Escolha uma visualização confortável para você.</p></div></div>
            <form class="accessibility-form" method="POST" action="{{ route('accessibility') }}">
                @csrf @method('PATCH')
                <label>Tamanho da fonte<select name="font_scale"><option value="normal" @selected(session('accessibility.font_scale', 'normal') === 'normal')>Normal</option><option value="large" @selected(session('accessibility.font_scale') === 'large')>Grande</option><option value="xlarge" @selected(session('accessibility.font_scale') === 'xlarge')>Extra grande</option></select></label>
                <input type="hidden" name="high_contrast" value="0">
                <label class="contrast-option"><input type="checkbox" name="high_contrast" value="1" @checked(session('accessibility.high_contrast'))> Modo alto contraste</label>
                <button type="submit" class="btn btn-secondary">Salvar preferências</button>
            </form>
        </section>
        <div class="card caregiver-call-card"><div><strong>Precisa de ajuda com o remédio?</strong><p>Entre em contato com seu cuidador.</p><p>Este protótipo é um apoio: não envia lembretes e não substitui orientação profissional. São exibidas apenas as doses do ciclo de hoje.</p></div></div>
    </main>
    <nav class="bottom-nav" aria-label="Navegação do paciente"><a href="{{ route('patient.home') }}" class="active"><x-icon name="clock" />Dose agora</a><a href="#acessibilidade"><x-icon name="settings" />Acessibilidade</a><a href="{{ route('caregiver.dashboard') }}"><x-icon name="users" />Cuidador</a></nav>
</div>
@endsection
