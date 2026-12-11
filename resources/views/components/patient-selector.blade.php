<div class="patient-selector">
    <span class="avatar" aria-hidden="true">{{ $activePatient ? mb_strtoupper(mb_substr($activePatient->name, 0, 1)) : '?' }}</span>
    @if ($patients->isNotEmpty())
        <form class="selector-form" method="POST" action="{{ route('caregiver.patient.select') }}">
            @csrf
            <label>Paciente ativo
                <select name="patient_id">
                    @foreach ($patients as $patient)
                        <option value="{{ $patient->id }}" @selected($activePatient?->id === $patient->id)>{{ $patient->name }}</option>
                    @endforeach
                </select>
            </label>
            <button class="btn btn-secondary" type="submit">Selecionar</button>
        </form>
    @else
        <span>Nenhum paciente cadastrado</span>
    @endif
</div>
