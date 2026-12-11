@extends('layouts.app')
@section('title', 'Criar conta - DOSA')
@section('content')
<div class="auth-page">
    <header class="simple-header"><x-logo /><span class="secure-pill"><x-icon name="shield" /> Acesso seguro</span></header>
    <main class="auth-main">
        <div class="section-heading text-center"><span class="eyebrow">Cadastro rápido</span><h1>Como você deseja utilizar a DOSA hoje?</h1><p>A conta criada é de cuidador; o modo paciente usa os pacientes cadastrados nessa conta.</p></div>
        <div class="profile-grid">
            <div class="profile-card"><span class="icon-tile"><x-icon name="pill" /></span><div><h2>Sou Paciente</h2><p>Veja seus remédios com botões grandes e confirme suas doses sem complicação.</p><strong>Modo acessível e simplificado</strong></div></div>
            <div class="profile-card caregiver"><span class="icon-tile icon-tile-mint"><x-icon name="users" /></span><div><h2>Sou Cuidador ou Familiar</h2><p>Gerencie medicamentos, horários e pacientes.</p><strong>Gestão de rotinas</strong></div></div>
        </div>
        <div class="login-card card signup-form-card"><form method="POST" action="{{ route('register') }}">
            @csrf
            <label>Modo de visualização<select name="mode"><option value="patient" @selected(old('mode') === 'patient')>Paciente</option><option value="caregiver" @selected(old('mode') === 'caregiver')>Cuidador ou familiar</option></select></label>
            <label>Nome<input name="name" value="{{ old('name') }}" autocomplete="name" required maxlength="255"></label>
            <label>E-mail<input name="email" type="email" value="{{ old('email') }}" autocomplete="email" required maxlength="255"></label>
            <label>Senha (mínimo de 8 caracteres)<input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
            <button type="submit" class="btn btn-primary">Criar conta →</button>
        </form></div>
        <p class="auth-login">Já tem uma conta? <a href="{{ route('login') }}">Entrar agora</a></p>
    </main>
</div>
@endsection
