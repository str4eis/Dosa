import { Search, UserPlus } from "lucide-react"
import { useState, type FormEvent } from "react"
import CaregiverShell from "../components/CaregiverShell"
import { Button, Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverPatients() {
  const { patients, medications, activePatientId, setActivePatientId, addPatient } = useMedication()
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState("")
  const [age, setAge] = useState("")
  const [saving, setSaving] = useState(false)
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  const filteredPatients = patients.filter((patient) =>
    normalize(patient.name).includes(normalize(search.trim())),
  )

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    const saved = await addPatient({ name: name.trim(), ...(age === "" ? {} : { age: Number(age) }) })
    setSaving(false)
    if (saved) {
      setName("")
      setAge("")
      setShowForm(false)
      setSearch("")
    }
  }

  return (
    <CaregiverShell>
      <main className="caregiver-content-page">
        <div className="content-page-header">
          <div>
            <span className="page-kicker">Gestão familiar</span>
            <h1>Meus Pacientes</h1>
            <p>Acompanhe pacientes e medicamentos cadastrados.</p>
          </div>
          <Button onClick={() => setShowForm(true)} ariaLabel="Cadastrar novo paciente">
            <UserPlus /> Novo paciente
          </Button>
        </div>
        {showForm && (
          <Card className="login-card">
            <form onSubmit={submit}>
              <h2>Cadastrar paciente</h2>
              <label>Nome <input required maxLength={255} value={name} onChange={(event) => setName(event.target.value)} /></label>
              <label>Idade (opcional) <input type="number" min="0" max="130" value={age} onChange={(event) => setAge(event.target.value)} /></label>
              <div className="modal-actions">
                <Button variant="secondary" disabled={saving} onClick={() => setShowForm(false)} ariaLabel="Cancelar cadastro de paciente">Cancelar</Button>
                <Button type="submit" disabled={saving} ariaLabel="Salvar paciente">{saving ? "Salvando..." : "Salvar paciente"}</Button>
              </div>
            </form>
          </Card>
        )}
        <label className="patient-search">
          <Search />
          <input type="search" placeholder="Buscar por nome..." aria-label="Buscar paciente" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="patients-detailed-grid">
          {filteredPatients.map((patient) => {
            const patientMedications = medications.filter((medication) => medication.patientId === patient.id)
            const nextDose = patientMedications.filter((medication) => medication.status !== "confirmed").sort((a, b) => a.time.localeCompare(b.time))[0]
            return (
              <Card key={patient.id} accent="brand" className="patient-detail-card">
                <div className="patient-card-heading">
                  <span className="avatar">{patient.initials}</span>
                  <div>
                    <h2>{patient.name}</h2>
                    <p>{patient.age === null ? "Idade não informada" : `${patient.age} anos`}</p>
                  </div>
                  <StatusBadge status={nextDose ? "warning" : "success"}>
                    {nextDose ? "Dose pendente" : "Sem dose pendente"}
                  </StatusBadge>
                </div>
                <div className="patient-stats">
                  <div><span>Confirmações registradas</span><strong>{patient.adherence === null ? "—" : `${patient.adherence}%`}</strong></div>
                  <div><span>Medicamentos</span><strong>{patientMedications.length}</strong></div>
                </div>
                <div className="next-patient-dose">
                  <span>Próxima dose</span>
                  <strong>{nextDose ? `${nextDose.time} ${nextDose.name}` : "Nenhuma"}</strong>
                </div>
                <Button variant="secondary" onClick={() => setActivePatientId(patient.id)} ariaLabel={`Selecionar ${patient.name}`}>{activePatientId === patient.id ? "Paciente selecionado" : "Ver rotina"}</Button>
              </Card>
            )
          })}
          {filteredPatients.length === 0 && <p role="status">{patients.length ? "Nenhum paciente encontrado." : "Nenhum paciente cadastrado. Use Novo paciente para começar."}</p>}
        </div>
      </main>
    </CaregiverShell>
  )
}
