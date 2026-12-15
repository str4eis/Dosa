import { CalendarDays, CheckCircle2, Clock3 } from "lucide-react"
import CaregiverShell from "../components/CaregiverShell"
import MedicationCard from "../components/MedicationCard"
import { Button, Card } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverAgenda() {
  const { medications, activePatient, adherence, patients, setActivePatientId } = useMedication()
  const patientMedications = medications
    .filter(
      (medication) =>
        medication.patientId === activePatient?.id,
    )
    .sort((a, b) => a.time.localeCompare(b.time))
  const confirmed = patientMedications.filter(
    (medication) => medication.status === "confirmed",
  ).length

  return (
    <CaregiverShell>
      <main className="caregiver-content-page">
        <div className="content-page-header">
          <div>
            <span className="page-kicker">Cronograma diário</span>
            <h1>Agenda de medicamentos</h1>
            <p>{activePatient?.name ?? (patients.length ? "Todos os pacientes" : "Nenhum paciente cadastrado")}</p>
          </div>
          <CalendarDays className="page-header-icon" />
        </div>
        {!activePatient ? (
          <Card className="agenda-patient-picker">
            <h2>Escolha um paciente</h2>
            <p>A agenda mostra as doses de um paciente por vez.</p>
            <div className="agenda-patient-options">
              {patients.map((patient) => (
                <Button key={patient.id} variant="secondary" onClick={() => setActivePatientId(patient.id)} ariaLabel={`Ver agenda de ${patient.name}`}>
                  {patient.name}
                </Button>
              ))}
            </div>
          </Card>
        ) : (
          <>
        <div className="agenda-summary">
          <Card>
            <span>Confirmações registradas</span>
            <strong>
              {confirmed} de {patientMedications.length} doses tomadas
            </strong>
            <progress
              className="progress progress-success w-full"
              value={
                patientMedications.length
                  ? (confirmed / patientMedications.length) * 100
                  : 0
              }
              max={100}
              aria-label="Doses confirmadas na agenda"
            />
          </Card>
          <Card>
            <span>Medicamentos confirmados</span>
            <strong>{adherence === null ? "—" : `${adherence}%`}</strong>
            {confirmed ? <CheckCircle2 /> : <Clock3 />}
          </Card>
        </div>
        <section className="agenda-timeline">
          <h2>Cronograma clínico</h2>
          <p>Os horários não possuem data nem repetição automática nesta versão.</p>
          {patientMedications.map((medication) => (
            <MedicationCard key={medication.id} medication={medication} />
          ))}
        </section>
          </>
        )}
      </main>
    </CaregiverShell>
  )
}
