import {
  AlarmClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Info,
  Phone,
  Pill,
  ShieldAlert,
} from "lucide-react"
import { useState } from "react"
import { Button, Card, Logo, StatusBadge } from "../components/UI"
import PatientNavigation from "../components/PatientNavigation"
import { isDueByToday, useMedication } from "../context/MedicationContext"
import { getMedicationIcon } from "../utils/medicationIcons"

export default function PatientHome() {
  const { confirmDose, postponeDose, medications, activePatient } =
    useMedication()
  const [feedback, setFeedback] = useState<{
    patientId: number
    message: string
    success: boolean
  } | null>(null)
  const patientMedications = medications.filter(
    (medication) => medication.patientId === activePatient.id,
  )
  const pendingDoses = patientMedications
    .filter(
      (medication) =>
        medication.status !== "confirmed" &&
        isDueByToday(medication.scheduledDate),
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
            <i /> Conectado à Maria (Filha)
          </span>
        </div>
        <a
          className="sos-button"
          href="tel:+5511984521100"
          aria-label="Ligar para emergência SOS"
        >
          <ShieldAlert /> SOS
        </a>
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
            Olá, <span>{activePatient.name}!</span>
          </h1>
          <p>Tudo pronto para cuidar da sua saúde hoje.</p>
          <div role="status" aria-atomic="true">
            {feedback?.patientId === activePatient.id && feedback.message && (
              <div className="instruction-box">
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
          <Card className="current-dose-card" accent="brand">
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
              <div className="dose-photo">
                <MedicationIcon aria-hidden="true" />
              </div>
              <small>{currentDose.period}</small>
              <h2>{currentDose.name}</h2>
              <strong>{currentDose.dosage}</strong>
            </div>
            <div className="instruction-box">
              <Info />
              <p>{currentDose.instruction}</p>
            </div>
            <div className="patient-actions">
              <Button
                onClick={() => {
                  const confirmed = confirmDose(currentDose.id)
                  setFeedback({
                    patientId: activePatient.id,
                    success: confirmed,
                    message: confirmed
                      ? `Dose de ${currentDose.name} confirmada.`
                      : "Não foi possível confirmar a dose.",
                  })
                }}
                ariaLabel="Confirmar que tomei meu remédio"
              >
                <CheckCircle2 /> TOMEI MEU REMÉDIO
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  const postponed = postponeDose(currentDose.id)
                  setFeedback({
                    patientId: activePatient.id,
                    success: postponed !== null,
                    message: postponed
                      ? `Dose de ${currentDose.name} adiada para ${postponed.time}${
                          isDueByToday(postponed.scheduledDate)
                            ? ""
                            : ` do dia ${postponed.scheduledDate.split("-").reverse().join("/")}`
                        }.`
                      : "Não foi possível adiar a dose.",
                  })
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
              {patientMedications.length
                ? "Nenhuma dose pendente hoje"
                : "Nenhum medicamento cadastrado"}
            </h2>
            <p>
              {patientMedications.length
                ? "Não há mais doses para tomar hoje."
                : "Peça ao seu cuidador para cadastrar seus medicamentos."}
            </p>
          </Card>
        )}

        {nextDose && (
          <section className="next-dose">
            <div className="section-row">
              <h2>Próxima dose hoje</h2>
              <span>{nextDose.period}</span>
            </div>
            <Card className="next-dose-card">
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
                <p>{nextDose.instruction}</p>
                <small>
                  <Clock3 /> Aguardando horário
                </small>
              </div>
            </Card>
          </section>
        )}
        <Card className="caregiver-call-card">
          <span className="avatar">M</span>
          <div>
            <strong>Precisa de ajuda com o remédio?</strong>
            <p>Ligue direto para sua filha Maria</p>
          </div>
          <a href="tel:+5511984521100" aria-label="Ligar para cuidadora Maria">
            <Phone /> Ligar
          </a>
        </Card>
      </main>
      <PatientNavigation />
    </div>
  )
}
