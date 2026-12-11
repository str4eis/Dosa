@extends('layouts.app')
@section('content')
<div class="caregiver-page">
    <header class="caregiver-header">
        <div class="caregiver-header-top">
            <div><x-logo /><small>Modo cuidador</small></div>
            <div class="nav-actions">
                <a class="btn btn-secondary" href="{{ route('patient.home') }}">Modo paciente</a>
                <form method="POST" action="{{ route('logout') }}">@csrf<button class="btn btn-ghost" type="submit">Sair</button></form>
            </div>
        </div>
        <x-patient-selector :patients="$patients" :active-patient="$activePatient" />
    </header>
    @yield('caregiver-content')
    <nav class="bottom-nav" aria-label="Navegação do cuidador">
        <a href="{{ route('caregiver.dashboard') }}" class="{{ request()->routeIs('caregiver.dashboard') ? 'active' : '' }}"><x-icon name="home" />Resumo</a>
        <a href="{{ route('caregiver.patients') }}" class="{{ request()->routeIs('caregiver.patients') ? 'active' : '' }}"><x-icon name="users" />Pacientes</a>
        <a href="{{ route('caregiver.agenda') }}" class="{{ request()->routeIs('caregiver.agenda') ? 'active' : '' }}"><x-icon name="calendar" />Agenda</a>
    </nav>
</div>
@endsection
