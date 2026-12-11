@props(['medication'])
<article class="card medication-row">
    <div class="medication-time"><strong>{{ $medication->scheduled_at->format('H:i') }}</strong>@if (! $medication->scheduled_at->isToday())<span>{{ $medication->scheduled_at->format('d/m') }}</span>@endif</div>
    <div class="medication-body">
        <div class="medication-heading">
            <span class="medicine-image"><x-icon name="pill" /></span>
            <div><h3>{{ $medication->name }}</h3><p>{{ $medication->dosage }} @if($medication->instructions) · {{ $medication->instructions }} @endif</p></div>
            <span class="badge badge-{{ $medication->status === 'confirmed' ? 'success' : 'warning' }}">{{ match($medication->status) { 'confirmed' => 'Confirmada', 'delayed' => 'Adiada', default => 'Pendente' } }}</span>
        </div>
    </div>
</article>
