<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>@yield('title', 'DOSA - cuidado conectado')</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="font-{{ session('accessibility.font_scale', 'normal') }} {{ session('accessibility.high_contrast') ? 'high-contrast' : '' }}">
    @if (session('status') || $errors->any())
        <div class="page-notices">
            @if (session('status')) <div class="notice" role="status">{{ session('status') }}</div> @endif
            @if ($errors->any())
                <div class="notice notice-error" role="alert">
                    <strong>Não foi possível concluir a operação:</strong>
                    <ul>@foreach ($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul>
                </div>
            @endif
        </div>
    @endif
    @yield('content')
</body>
</html>
