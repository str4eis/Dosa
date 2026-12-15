import { CheckCircle2, Clock3, History } from "lucide-react"
import PatientNavigation from "../components/PatientNavigation"
import { Card, Logo, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function PatientHistory() {
  const { history, activePatient } = useMedication()
  const patientHistory = history
    .filter(
      (item) =>
        item.patientId === activePatient?.id,
    )
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))
  const taken = patientHistory.filter((item) => item.status === "taken").length

  return (
    <div className="patient-page">
      <header className="patient-header">
        <div>
          <Logo />
          <span>Status dos medicamentos</span>
        </div>
      </header>
      <main className="patient-main">
        <div className="settings-title">
          <span>
            <History />
          </span>
          <div>
            <h1>Histórico</h1>
            <p>Veja o status atual dos medicamentos cadastrados.</p>
          </div>
        </div>
        <Card className="history-summary">
          <div>
            <span>Medicamentos confirmados</span>
            <strong>
              {taken} de {patientHistory.length}
            </strong>
          </div>
          <progress
            className="progress progress-success w-full"
            value={
              patientHistory.length
                ? (taken / patientHistory.length) * 100
                : 0
            }
            max={100}
            aria-label="Medicamentos confirmados no histórico"
          />
          <p>O histórico com data e horário das confirmações ainda não está disponível.</p>
        </Card>
        <section className="history-list" aria-label="Status dos medicamentos">
          {patientHistory.map((item) => (
            <Card
              key={item.id}
              accent={item.status === "taken" ? "success" : "warning"}
              className="history-dose-card med-card-colored"
              style={{
                background: item.color.bg,
                borderColor: item.color.dot,
                "--med-accent": item.color.dot,
              "--med-bg": item.color.bg,
              } as React.CSSProperties}
            >
              <div className="history-time">
                <strong>{item.scheduledTime}</strong>
                <span>Horário cadastrado</span>
              </div>
              <div>
                <h2>
                  {item.medicationName} {item.dosage}
                </h2>
                <span
                  className="med-color-name"
                  style={{ "--med-ink": item.color.ink } as React.CSSProperties}
                >
                  <span className="med-color-dot" style={{ background: item.color.dot }} aria-hidden="true" />
                  {item.color.name}
                </span>
                <StatusBadge
                  status={item.status === "taken" ? "success" : "warning"}
                >
                  {item.status === "taken" ? <CheckCircle2 /> : <Clock3 />}
                  {item.status === "taken"
                    ? "Confirmado"
                    : "Aguardando horário"}
                </StatusBadge>
              </div>
            </Card>
          ))}
        </section>
        {!activePatient && <p role="status">Nenhum paciente cadastrado nesta conta.</p>}
      </main>
      <PatientNavigation />
    </div>
  )
}
