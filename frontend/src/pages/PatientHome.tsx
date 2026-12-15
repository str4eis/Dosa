import {
  AlarmClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Info,
  Pill,
} from "lucide-react"
import { useState } from "react"
import { Button, Card, Logo, StatusBadge } from "../components/UI"
import PatientNavigation from "../components/PatientNavigation"
import { useMedication } from "../context/MedicationContext"
import { getMedicationIcon } from "../utils/medicationIcons"

export default function PatientHome() {
  const { confirmDose, postponeDose, medications, activePatient } =
    useMedication()
  const [feedback, setFeedback] = useState<{
    patientId: number
    message: string
    success: boolean
  } | null>(null)
  const [saving, setSaving] = useState(false)
  const patientMedications = medications.filter(
    (medication) => medication.patientId === activePatient?.id,
  )
  const pendingDoses = patientMedications
    .filter(
      (medication) =>
        medication.status !== "confirmed",
    )
    .sort((a, b) => a.time.localeCompare(b.time))
  const [currentDose, nextDose] = pendingDoses
  const MedicationIcon = currentDose
    ? getMedicationIcon(currentDose.name, currentDose.dosage)
    : null
  const now = new Date()

  return (
    <div className="patient-page">
      <header className="patient-header">
        <div>
          <Logo />
          <span>
            <i /> Modo paciente
          </span>
        </div>
      </header>
      <main className="patient-main">
        <Card className="greeting-card">
          <div className="date-row">
            <StatusBadge status="info">
              <CalendarDays />{" "}
              {now.toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </StatusBadge>
            <strong>
              {now.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </strong>
          </div>
          <h1>
            Olá{activePatient ? <>, <span>{activePatient.name}!</span></> : "!"}
          </h1>
          <p>Tudo pronto para cuidar da sua saúde hoje.</p>
          <div role="status" aria-atomic="true">
            {feedback && feedback.patientId === activePatient?.id && feedback.message && (
              <div
                className={`alert ${feedback.success ? "alert-success" : "alert-info"}`}
                role="status"
              >
                {feedback.success ? (
                  <CheckCircle2 aria-hidden="true" />
                ) : (
                  <Info aria-hidden="true" />
                )}
                <p>
                  <strong>{feedback.message}</strong>
                </p>
              </div>
            )}
          </div>
        </Card>

        {currentDose && MedicationIcon ? (
          <Card
            className="current-dose-card med-card-colored"
            accent="brand"
            style={{
              background: currentDose.color.bg,
              borderColor: currentDose.color.dot,
              "--med-accent": currentDose.color.dot,
              "--med-bg": currentDose.color.bg,
            } as React.CSSProperties}
          >
            <div className="dose-status">
              <StatusBadge status="warning">
                <AlarmClock />{" "}
                {currentDose.status === "postponed"
                  ? "DOSE ADIADA"
                  : "PRÓXIMA DOSE"}
              </StatusBadge>
              <strong>{currentDose.time}</strong>
            </div>
            <div className="dose-identification">
              <div
                className="dose-photo"
                style={{
                  background: "rgba(255,255,255,.72)",
                  borderColor: currentDose.color.dot,
                  color: currentDose.color.ink,
                }}
              >
                <MedicationIcon aria-hidden="true" />
              </div>
              <span
                className="med-color-name"
                style={{ "--med-ink": currentDose.color.ink } as React.CSSProperties}
              >
                <span className="med-color-dot" style={{ background: currentDose.color.dot }} aria-hidden="true" />
                {currentDose.color.name}
              </span>
              <small>{currentDose.period}</small>
              <h2>{currentDose.name}</h2>
              <strong>{currentDose.dosage}</strong>
            </div>
            <div className="instruction-box" style={{ background: "rgba(255,255,255,.65)" }}>
              <Info />
              <p>{currentDose.instruction}</p>
            </div>
            <div className="patient-actions">
              <Button
                className="btn-lg"
                disabled={saving}
                onClick={async () => {
                  if (saving || !activePatient) return
                  setSaving(true)
                  const confirmed = await confirmDose(currentDose.id)
                  setFeedback({
                    patientId: activePatient.id,
                    success: confirmed,
                    message: confirmed
                      ? `Dose de ${currentDose.name} confirmada.`
                      : "Não foi possível confirmar a dose.",
                  })
                  setSaving(false)
                }}
                ariaLabel="Confirmar que tomei meu remédio"
              >
                <CheckCircle2 /> TOMEI MEU REMÉDIO
              </Button>
              <Button
                variant="secondary"
                disabled={saving}
                onClick={async () => {
                  if (saving || !activePatient) return
                  setSaving(true)
                  const postponed = await postponeDose(currentDose.id)
                  setFeedback({
                    patientId: activePatient.id,
                    success: false,
                    message: postponed
                      ? `Dose de ${currentDose.name} adiada para ${postponed.time}.`
                      : "Não foi possível adiar a dose.",
                  })
                  setSaving(false)
                }}
                ariaLabel="Adiar remédio por 15 minutos"
              >
                <AlarmClock /> Adiar por 15 minutos
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="current-dose-card" accent="success">
            <h2>
              {!activePatient ? "Nenhum paciente cadastrado" : patientMedications.length
                ? "Nenhuma dose pendente"
                : "Nenhum medicamento cadastrado"}
            </h2>
            <p>
              {!activePatient
                ? "Peça ao cuidador para cadastrar um paciente no painel."
                : patientMedications.length
                  ? "Todos os medicamentos cadastrados estão confirmados."
                  : "Peça ao seu cuidador para cadastrar seus medicamentos."}
            </p>
          </Card>
        )}

        {nextDose && (
          <section className="next-dose">
            <div className="section-row">
              <h2>Próxima dose</h2>
              <span>{nextDose.period}</span>
            </div>
            <Card
              className="next-dose-card med-card-colored"
              accent="brand"
              style={{
                background: nextDose.color.bg,
                borderColor: nextDose.color.dot,
                "--med-accent": nextDose.color.dot,
              "--med-bg": nextDose.color.bg,
              } as React.CSSProperties}
            >
              <span className="icon-tile icon-tile-blue">
                <Pill />
              </span>
              <div>
                <strong>
                  {nextDose.time}{" "}
                  <StatusBadge status="info">
                    {nextDose.status === "postponed" ? "Adiada" : "Pendente"}
                  </StatusBadge>
                </strong>
                <h3>
                  {nextDose.name} {nextDose.dosage}
                </h3>
                <span
                  className="med-color-name"
                  style={{ "--med-ink": nextDose.color.ink } as React.CSSProperties}
                >
                  <span className="med-color-dot" style={{ background: nextDose.color.dot }} aria-hidden="true" />
                  {nextDose.color.name}
                </span>
                <p>{nextDose.instruction}</p>
                <small>
                  <Clock3 /> Aguardando horário
                </small>
              </div>
            </Card>
          </section>
        )}
        <Card className="caregiver-call-card">
          <div>
            <strong>Precisa de ajuda com o remédio?</strong>
            <p>Entre em contato com seu cuidador.</p>
            <p>Os horários não possuem data nem repetição automática nesta versão.</p>
          </div>
        </Card>
      </main>
      <PatientNavigation />
    </div>
  )
}
