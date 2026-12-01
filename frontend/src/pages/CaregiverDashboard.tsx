import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react"
import CaregiverShell from "../components/CaregiverShell"
import MedicationCard from "../components/MedicationCard"
import { Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverDashboard() {
  const { medications, adherence, activePatient, patients } = useMedication()
  const patientMedications = medications.filter(
    (medication) =>
      medication.patientId === activePatient?.id,
  )
  const confirmed = patientMedications.filter(
    (medication) => medication.status === "confirmed",
  )

  return (
    <CaregiverShell>
      <main className="caregiver-main">
        {confirmed.length > 0 && (
          <div className="confirmation-banner" role="status">
            <span>✓</span>
            <div>
              <strong>Dose confirmada</strong>
              <p>
                {confirmed[0].name} consta como confirmado para {activePatient?.name}.
              </p>
            </div>
          </div>
        )}

        <section className="summary-section">
          <div className="section-row">
            <div>
              <span className="page-kicker">Visão Geral</span>
              <h1>Resumo clínico</h1>
            </div>
            <span>Dados carregados</span>
          </div>
          <div className="summary-grid">
            <Card>
              <div className="summary-label">
                Confirmações registradas <BarChart3 />
              </div>
              <strong className="metric">{adherence === null ? "—" : `${adherence}%`}</strong>
              <p>Percentual dos medicamentos cadastrados com status confirmado.</p>
            </Card>
            <Card>
              <div className="summary-label">
                Medicamentos <CalendarDays />
              </div>
              <strong className="metric">
                {confirmed.length}/{patientMedications.length}
              </strong>
              <div className="progress">
                <span
                  style={{
                    width: `${
                      patientMedications.length
                        ? (confirmed.length / patientMedications.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
              <p>
                Próxima dose:{" "}
                <strong>
                  {patientMedications.find(
                    (medication) => medication.status !== "confirmed",
                  )?.time ?? "Nenhuma"}
                </strong>
              </p>
            </Card>
            <Card className="stock-summary">
              <div className="summary-label">
                Pacientes ativos <Users />
              </div>
              <strong className="metric">{patients.length}</strong>
              <p className="summary-note">Pacientes cadastrados nesta conta.</p>
            </Card>
          </div>
        </section>

        <section className="schedule-section">
          <div className="section-row">
            <div>
              <h2>Status dos medicamentos</h2>
              <p>{activePatient?.name ?? "Cadastre um paciente para começar."}</p>
            </div>
            {confirmed.length ? <CheckCircle2 /> : <Clock3 />}
          </div>
          <div className="schedule-list">
            {patientMedications.map((medication) => (
              <MedicationCard key={medication.id} medication={medication} />
            ))}
          </div>
        </section>

        <aside className="management-panel">
          <h2>Pacientes acompanhados</h2>
          <div className="patient-mini-list">
            {patients.map((patient) => (
              <Card key={patient.id}>
                <span className="avatar">{patient.initials}</span>
                <div>
                  <strong>{patient.name}</strong>
                  <small>
                    {patient.age === null ? "Idade não informada" : `${patient.age} anos`}
                  </small>
                </div>
                <StatusBadge
                  status={patient.adherence !== null && patient.adherence >= 90 ? "success" : "info"}
                >
                  {patient.adherence === null ? "—" : `${patient.adherence}%`}
                </StatusBadge>
              </Card>
            ))}
          </div>
          <Card className="stock-alert-card">
            <p>Esta versão não registra data da dose, recorrência ou estoque.</p>
          </Card>
        </aside>
      </main>
    </CaregiverShell>
  )
}
