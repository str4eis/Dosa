import { QrCode, Search, UserPlus } from "lucide-react"
import { useState } from "react"
import CaregiverShell from "../components/CaregiverShell"
import { Button, Card, StatusBadge } from "../components/UI"
import { isDueByToday, useMedication } from "../context/MedicationContext"

export default function CaregiverPatients() {
  const { patients, medications, setActivePatientId } = useMedication()
  const [search, setSearch] = useState("")
  const [copyMessage, setCopyMessage] = useState("")
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
  const filteredPatients = patients.filter((patient) =>
    normalize(patient.name).includes(normalize(search.trim())),
  )

  const copyInvite = async () => {
    try {
      if (!navigator.clipboard)
        throw new Error("Área de transferência indisponível")
      await navigator.clipboard.writeText("DOSA-8821")
      setCopyMessage("Código copiado!")
    } catch (error) {
      console.error("Não foi possível copiar o código de convite.", error)
      setCopyMessage("Não foi possível copiar. Use o código DOSA-8821.")
    }
  }

  return (
    <CaregiverShell>
      <main className="caregiver-content-page">
        <div className="content-page-header">
          <div>
            <span className="page-kicker">Gestão familiar</span>
            <h1>Meus Pacientes</h1>
            <p>Acompanhe adesão, próximas doses e alertas em um só lugar.</p>
          </div>
          <Button
            onClick={() => window.alert("Código de convite: DOSA-8821")}
            ariaLabel="Vincular novo paciente"
          >
            <UserPlus /> Novo paciente
          </Button>
        </div>
        <label className="patient-search">
          <Search />
          <input
            type="search"
            placeholder="Buscar por nome..."
            aria-label="Buscar paciente"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div className="patients-detailed-grid">
          {filteredPatients.map((patient) => {
            const patientMedications = medications.filter(
              (medication) => medication.patientId === patient.id,
            )
            const nextDose = patientMedications
              .filter((medication) => medication.status !== "confirmed")
              .sort((a, b) => {
                const aFuture = !isDueByToday(a.scheduledDate)
                const bFuture = !isDueByToday(b.scheduledDate)
                return (
                  Number(aFuture) - Number(bFuture) ||
                  (aFuture && bFuture
                    ? (a.scheduledDate ?? "").localeCompare(
                        b.scheduledDate ?? "",
                      )
                    : 0) ||
                  a.time.localeCompare(b.time)
                )
              })[0]
            return (
              <Card
                key={patient.id}
                accent={patient.adherence >= 90 ? "success" : "warning"}
                className="patient-detail-card"
              >
                <div className="patient-card-heading">
                  <span className="avatar">{patient.initials}</span>
                  <div>
                    <h2>{patient.name}</h2>
                    <p>
                      {patient.age} anos • {patient.relationship}
                    </p>
                  </div>
                  <StatusBadge
                    status={patient.adherence >= 90 ? "success" : "warning"}
                  >
                    {patient.adherence >= 90
                      ? "Tudo em dia"
                      : "1 dose pendente"}
                  </StatusBadge>
                </div>
                <div className="patient-stats">
                  <div>
                    <span>Adesão semanal</span>
                    <strong>{patient.adherence}%</strong>
                  </div>
                  <div>
                    <span>Medicamentos</span>
                    <strong>{patientMedications.length}</strong>
                  </div>
                </div>
                <div className="next-patient-dose">
                  <span>Próxima dose</span>
                  <strong>
                    {nextDose?.time ?? "Concluída"} {nextDose?.name}
                    {nextDose?.scheduledDate &&
                    !isDueByToday(nextDose.scheduledDate)
                      ? ` (${nextDose.scheduledDate.split("-").reverse().join("/")})`
                      : ""}
                  </strong>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => setActivePatientId(patient.id)}
                  ariaLabel={`Selecionar ${patient.name}`}
                >
                  Ver rotina
                </Button>
              </Card>
            )
          })}
          {filteredPatients.length === 0 && (
            <p role="status">Nenhum paciente encontrado.</p>
          )}
          <Card className="link-patient-card">
            <QrCode />
            <h2>Vincular novo paciente</h2>
            <p>Use o código familiar DOSA-8821 para conectar outro perfil.</p>
            <Button
              variant="secondary"
              onClick={copyInvite}
              ariaLabel="Copiar código de vínculo DOSA 8821"
            >
              Copiar código
            </Button>
            <p role="status">{copyMessage}</p>
          </Card>
        </div>
      </main>
    </CaregiverShell>
  )
}
