import {
  CheckCircle2,
  Clock3,
  KeyRound,
  UserPlus,
  Users,
} from "lucide-react"
import type { CSSProperties } from "react"
import { Link } from "react-router-dom"
import CaregiverShell from "../components/CaregiverShell"
import MedicationCard from "../components/MedicationCard"
import { Button, Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverDashboard() {
  const {
    medications,
    adherence,
    activePatient,
    activePatientId,
    patients,
    dataStatus,
    setActivePatientId,
  } = useMedication()

  if (dataStatus === "ready" && patients.length === 0) {
    return (
      <CaregiverShell>
        <main className="caregiver-main">
          <section className="empty-dashboard">
            <div className="card dosa-card bg-base-100">
              <span className="badge badge-outline badge-secondary gap-2">
                <UserPlus /> Primeiro passo
              </span>
              <h1>Cadastre seu primeiro paciente.</h1>
              <p>
                A DOSA precisa de alguém para cuidar. Cadastre o paciente, gere
                o acesso dele e comece a acompanhar a rotina em um só lugar.
              </p>
              <div className="empty-steps">
                <div>
                  <span>01</span>
                  <h2>Cadastre</h2>
                  <p>Informe nome e idade. Leva menos de um minuto.</p>
                </div>
                <div>
                  <span>02</span>
                  <h2>Gere o acesso</h2>
                  <p>Um código e um PIN para o paciente entrar no modo acessível.</p>
                </div>
                <div>
                  <span>03</span>
                  <h2>Acompanhe</h2>
                  <p>Cadastre remédios, horários e confirme as doses com ele.</p>
                </div>
              </div>
              <div className="empty-actions">
                <Link to="/cuidador/pacientes?novo=1" className="btn btn-primary">
                  <UserPlus /> Cadastrar primeiro paciente
                </Link>
                <Link to="/login" className="btn btn-ghost">
                  <KeyRound /> Já tenho um código de paciente
                </Link>
              </div>
            </div>
          </section>
        </main>
      </CaregiverShell>
    )
  }

  const isAll = activePatientId === null
  const patientMedications = isAll
    ? medications
    : medications.filter((medication) => medication.patientId === activePatientId)
  const confirmed = patientMedications.filter(
    (medication) => medication.status === "confirmed",
  )
  const overallAdherence = patientMedications.length
    ? Math.round((confirmed.length * 100) / patientMedications.length)
    : null
  const displayedAdherence = isAll ? overallAdherence : adherence
  const nextDose = isAll
    ? null
    : patientMedications
        .filter((medication) => medication.status !== "confirmed")
        .sort((a, b) => a.time.localeCompare(b.time))[0]

  return (
    <CaregiverShell>
      <main className="caregiver-main">
        {!isAll && confirmed.length > 0 && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 aria-hidden="true" />
            <div>
              <strong>Dose confirmada</strong>
              <p>
                {confirmed[0].name} consta como confirmado para {activePatient?.name}.
              </p>
            </div>
          </div>
        )}

        <section className={`summary-section${isAll ? " overview-all" : ""}`}>
          <div className="section-row">
            <div>
              <span className="page-kicker">Visão geral</span>
              <h1>{isAll ? "Resumo dos pacientes" : activePatient?.name ?? "Resumo clínico"}</h1>
            </div>
            <label className="overview-filter">
              <span className="sr-only">Selecionar paciente da visão geral</span>
              <select
                className="select select-bordered select-sm"
                value={activePatientId ?? ""}
                onChange={(event) =>
                  setActivePatientId(event.target.value ? Number(event.target.value) : null)
                }
                aria-label="Selecionar paciente da visão geral"
              >
                <option value="">Todos os pacientes</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <div className="card dosa-card bg-base-100">
              <div className="card-body flex-row items-center gap-4 p-5">
                <div
                  className="radial-progress shrink-0 text-primary"
                  style={{ "--value": displayedAdherence ?? 0, "--size": "4.5rem", "--thickness": "6px" } as CSSProperties}
                  role="progressbar"
                  aria-valuenow={displayedAdherence ?? 0}
                  aria-label="Percentual de medicamentos confirmados"
                >
                  {displayedAdherence === null ? "—" : `${displayedAdherence}%`}
                </div>
                <div>
                  <div className="text-sm font-semibold text-base-content/70">
                    {isAll ? "Adesão geral" : "Adesão do paciente"}
                  </div>
                  <p className="mt-1 text-sm text-base-content/60">
                    {isAll
                      ? "Percentual confirmado em todos os pacientes."
                      : "Percentual confirmado no período."}
                  </p>
                </div>
              </div>
            </div>
            <div className="card dosa-card bg-base-100">
              <div className="card-body gap-2 p-5">
                <div className="text-sm font-semibold text-base-content/70">
                  Medicamentos
                </div>
                <div className="text-3xl font-bold">
                  {confirmed.length}/{patientMedications.length}
                </div>
                <progress
                  className="progress progress-success w-full"
                  value={
                    patientMedications.length
                      ? (confirmed.length / patientMedications.length) * 100
                      : 0
                  }
                  max={100}
                  aria-label="Medicamentos confirmados"
                />
                <p className="text-sm text-base-content/60">
                  {isAll ? (
                    "Em todos os pacientes."
                  ) : (
                    <>Próxima dose: <strong>{nextDose?.time ?? "Nenhuma"}</strong></>
                  )}
                </p>
              </div>
            </div>
            <div className="card dosa-card bg-base-100">
              <div className="card-body gap-2 p-5">
                <div className="text-sm font-semibold text-base-content/70">
                  Pacientes ativos
                </div>
                <div className="text-3xl font-bold">{patients.length}</div>
                <p className="text-sm text-base-content/60">
                  Pacientes cadastrados nesta conta.
                </p>
              </div>
            </div>
          </div>
        </section>

        {isAll ? (
          <section className="all-patients-section">
            <div className="section-row">
              <div>
                <h2>Todos os pacientes</h2>
                <p>Adesão e próxima dose de cada pessoa acompanhada.</p>
              </div>
              <span>{patients.length} {patients.length === 1 ? "paciente" : "pacientes"}</span>
            </div>
            <div className="all-patients-grid">
              {patients.map((patient) => {
                const patientMeds = medications.filter(
                  (medication) => medication.patientId === patient.id,
                )
                const next = patientMeds
                  .filter((medication) => medication.status !== "confirmed")
                  .sort((a, b) => a.time.localeCompare(b.time))[0]
                return (
                  <Card key={patient.id} className="overview-patient-card">
                    <div className="patient-card-heading">
                      <div className="avatar avatar-placeholder">
                        <div className="w-11 rounded-full bg-secondary text-secondary-content">
                          <span className="text-sm font-bold">{patient.initials}</span>
                        </div>
                      </div>
                      <div>
                        <h2>{patient.name}</h2>
                        <p>{patient.age === null ? "Idade não informada" : `${patient.age} anos`}</p>
                      </div>
                      <StatusBadge
                        status={next ? "warning" : patientMeds.length ? "success" : "info"}
                      >
                        {next ? "Dose pendente" : patientMeds.length ? "Em dia" : "Sem remédios"}
                      </StatusBadge>
                    </div>
                    <div className="overview-patient-metrics">
                      <div>
                        <span>Adesão</span>
                        <strong>{patient.adherence === null ? "—" : `${patient.adherence}%`}</strong>
                      </div>
                      <div>
                        <span>Remédios</span>
                        <strong>{patientMeds.length}</strong>
                      </div>
                    </div>
                    <div className="next-patient-dose">
                      <span>Próxima dose</span>
                      <strong>{next ? `${next.time} ${next.name}` : "Nenhuma"}</strong>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => setActivePatientId(patient.id)}
                      ariaLabel={`Abrir visão de ${patient.name}`}
                    >
                      <Users /> Abrir paciente
                    </Button>
                  </Card>
                )
              })}
            </div>
          </section>
        ) : (
          <>
            <section className="schedule-section">
              <div className="section-row">
                <div>
                  <h2>Status dos medicamentos</h2>
                  <p>{activePatient?.name}</p>
                </div>
                {confirmed.length ? <CheckCircle2 /> : <Clock3 />}
              </div>
              <div className="schedule-list">
                {patientMedications.length === 0 && (
                  <div className="card dosa-card bg-base-100 p-5 text-center">
                    <p className="font-semibold">
                      Nenhum medicamento cadastrado para {activePatient?.name}.
                    </p>
                    <p className="mt-1 text-sm text-base-content/60">
                      Use <strong>+ Medicamento</strong> no topo para cadastrar a primeira dose.
                    </p>
                  </div>
                )}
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
                    <div className="avatar avatar-placeholder">
                      <div className="w-10 rounded-full bg-secondary text-secondary-content">
                        <span className="text-xs font-bold">{patient.initials}</span>
                      </div>
                    </div>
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
              <div className="alert alert-warning alert-soft mt-3 text-sm" role="note">
                Esta versão não registra data da dose, recorrência ou estoque.
              </div>
            </aside>
          </>
        )}
      </main>
    </CaregiverShell>
  )
}
