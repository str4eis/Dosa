@extends('layouts.app')
@section('content')
<div class="landing-page">
    <header class="marketing-header"><div class="container header-inner">
        <x-logo />
        <div class="header-actions">
            @auth
                <a class="btn btn-ghost" href="{{ route('caregiver.dashboard') }}">Meu painel</a>
                <a class="btn btn-primary" href="{{ route('patient.home') }}">Modo paciente</a>
            @else
                <a class="btn btn-ghost" href="{{ route('login') }}">Entrar</a>
                <a class="btn btn-primary" href="{{ route('register') }}">Criar conta</a>
            @endauth
        </div>
    </div></header>
    <main>
        <section class="hero"><div class="container hero-grid">
            <div class="hero-copy">
                <span class="eyebrow"><x-icon name="shield" /> Tecnologia que cuida de verdade</span>
                <h1>Tranquilidade para quem cuida, <span>simplicidade para quem toma.</span></h1>
                <p>Um protótipo de apoio para organizar a rotina de medicação de pacientes e cuidadores. Não envia lembretes nem substitui orientação profissional.</p>
                <div class="hero-actions"><a class="btn btn-primary" href="{{ route('register') }}">Começar gratuitamente →</a><a class="btn btn-secondary" href="{{ route('login') }}">Conhecer a demonstração</a></div>
                <div class="trust-row"><span><x-icon name="check" /> Grátis para começar</span><span><x-icon name="shield" /> Acesso seguro</span><span><x-icon name="users" /> Feito para famílias</span></div>
            </div>
            <div class="card card-accent-brand simulator-card static-demo-card" aria-label="Exemplo de visualização do paciente">
                <div class="simulator-top"><span>Visão do paciente</span><strong>08:00</strong></div>
                <div class="simulator-reminder"><span class="badge badge-warning"><x-icon name="clock" /> Hora do remédio</span><div class="pill-visual"><span>50</span></div><h3>Losartana Potássica</h3><strong>50 mg · 1 comprimido</strong><p>Tomar logo após o café da manhã com água.</p></div>
                <div class="demo-button"><x-icon name="check" /> Tomei meu remédio</div>
            </div>
        </div></section>
        <section class="section ecosystem"><div class="container">
            <div class="section-heading"><span class="eyebrow">Um cuidado que todos entendem</span><h2>Cuidado conectado</h2><p>Cada pessoa encontra exatamente o que precisa, sem complicação.</p></div>
            <div class="three-grid">
                <div class="card feature-card"><x-icon name="pill" /><h3>Paciente simples</h3><p>Botões grandes, linguagem clara e a próxima dose em destaque.</p></div>
                <div class="card feature-card"><x-icon name="users" /><h3>Família e cuidador</h3><p>Acompanhe pacientes, horários e confirmações em um só lugar.</p></div>
                <div class="card feature-card"><x-icon name="calendar" /><h3>Rotina organizada</h3><p>Cadastre medicamentos e consulte sua agenda de cuidados.</p></div>
            </div>
        </div></section>
    </main>
    <footer><div class="container footer-grid"><div><x-logo /><p>Cuidado com medicação mais humano, acessível e conectado.</p></div><div><h3>DOSA</h3><p>Uma rotina mais simples para toda a família.</p></div></div></footer>
</div>
@endsection
