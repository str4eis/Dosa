@extends('layouts.app')
@section('title', 'Entrar - DOSA')
@section('content')
<div class="auth-page login-page">
    <header class="simple-header"><x-logo /><span class="secure-pill"><x-icon name="shield" /> Acesso DOSA</span></header>
    <main class="login-main">
        <div class="section-heading text-center"><span class="eyebrow">Acesso DOSA</span><h1>Entre na sua conta</h1><p>Use sua conta de cuidador e escolha o modo de visualização.</p></div>
        <div class="card login-card">
            <form method="POST" action="{{ route('login') }}">
                @csrf
                <label>Perfil de acesso<select name="mode"><option value="patient" @selected(old('mode') === 'patient')>Paciente (Modo Acessível / Botões Gigantes)</option><option value="caregiver" @selected(old('mode') === 'caregiver')>Cuidador (Dashboard / Gestão de Doses)</option></select></label>
                <label for="email">E-mail<input id="email" name="email" type="email" value="{{ old('email') }}" autocomplete="email" required></label>
                <label for="password">Senha<input id="password" name="password" type="password" autocomplete="current-password" required></label>
                <button class="btn btn-primary" type="submit">Entrar</button>
                <button class="btn btn-secondary" type="button" data-demo-fill>Acesso rápido demo</button>
                <p>A demonstração exige os dados fictícios instalados no ambiente local.</p>
            </form>
        </div>
        <p class="auth-login">Ainda não tem conta? <a href="{{ route('register') }}">Criar conta</a></p>
    </main>
</div>
@endsection
