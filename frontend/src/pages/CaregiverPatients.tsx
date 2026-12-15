import { Check, Copy, KeyRound, Search, UserPlus } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import CaregiverShell from "../components/CaregiverShell"
import { Button, Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverPatients() {
  const { patients, medications, activePatientId, setActivePatientId, addPatient, generatePatientAccess, error } = useMedication()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(() => searchParams.get("novo") === "1")
  const [name, setName] = useState("")
  const [age, setAge] = useState("")
  const [saving, setSaving] = useState(false)
  const [access, setAccess] = useState<{ patientName: string; code: string; pin: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [generating, setGenerating] = useState<number | null>(null)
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
      setAccess({ patientName: saved.patient.name, code: saved.access.code, pin: saved.access.pin })
      setCopied(false)
      setName("")
      setAge("")
      setShowForm(false)
      setSearch("")
    }
  }

  const generateAccess = async (patientId: number, patientName: string) => {
    if (generating !== null) return
    setGenerating(patientId)
    const result = await generatePatientAccess(patientId)
    setGenerating(null)
    if (result) {
      setAccess({ patientName, code: result.code, pin: result.pin })
      setCopied(false)
    }
  }

  const copyAccess = async () => {
    if (!access) return
    const text = `Acesso DOSA de ${access.patientName}\nCódigo: ${access.code}\nPIN: ${access.pin}\nEntre em ${window.location.origin}/login, escolha Paciente e informe os dois dados.`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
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

        {access && (
          <Card className="patient-access-panel">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="badge badge-success">Acesso gerado</span>
                <h2 className="mt-2">Acesso de {access.patientName}</h2>
                <p>Compartilhe o código e o PIN com o paciente. O PIN não será exibido novamente.</p>
              </div>
              <Button variant="ghost" onClick={() => setAccess(null)} ariaLabel="Fechar painel de acesso">
                Fechar
              </Button>
            </div>
            <div className="access-credentials">
              <div><span>Código</span><code>{access.code}</code></div>
              <div><span>PIN</span><code>{access.pin}</code></div>
            </div>
            <p className="text-sm">
              No login, escolha <strong>Paciente</strong> e informe o código e o PIN.
              Se perder o PIN, gere um novo acesso.
            </p>
            <Button onClick={copyAccess} ariaLabel="Copiar acesso do paciente">
              {copied ? <Check /> : <Copy />} {copied ? "Acesso copiado" : "Copiar acesso"}
            </Button>
          </Card>
        )}

        {showForm && (
          <Card className="login-card">
            <form onSubmit={submit}>
              <h2>Cadastrar paciente</h2>
              <label>Nome <input className="input input-bordered w-full" required maxLength={255} value={name} onChange={(event) => setName(event.target.value)} /></label>
              <label>Idade (opcional) <input className="input input-bordered w-full" type="number" min="0" max="130" value={age} onChange={(event) => setAge(event.target.value)} /></label>
              <p className="text-sm text-base-content/60">
                Ao salvar, a DOSA gera um código e um PIN de acesso para este paciente.
              </p>
              {error && <p role="alert" className="alert alert-error text-sm">{error}</p>}
              <div className="modal-actions">
                <Button variant="secondary" disabled={saving} onClick={() => setShowForm(false)} ariaLabel="Cancelar cadastro de paciente">Cancelar</Button>
                <Button type="submit" disabled={saving} ariaLabel="Salvar paciente">{saving ? "Salvando..." : "Salvar paciente"}</Button>
              </div>
            </form>
          </Card>
        )}
        <label className="input input-bordered mb-5 flex w-full max-w-xl items-center gap-2">
          <Search className="size-4 opacity-60" aria-hidden="true" />
          <input type="search" className="grow" placeholder="Buscar por nome..." aria-label="Buscar paciente" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="patients-detailed-grid">
          {filteredPatients.map((patient) => {
            const patientMedications = medications.filter((medication) => medication.patientId === patient.id)
            const nextDose = patientMedications.filter((medication) => medication.status !== "confirmed").sort((a, b) => a.time.localeCompare(b.time))[0]
            return (
              <Card key={patient.id} accent="brand" className="patient-detail-card">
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
                  <StatusBadge status={nextDose ? "warning" : "success"}>
                    {nextDose ? "Dose pendente" : "Sem dose pendente"}
                  </StatusBadge>
                </div>
                <div className="patient-stats bg-base-200">
                  <div><span>Confirmações registradas</span><strong>{patient.adherence === null ? "—" : `${patient.adherence}%`}</strong></div>
                  <div><span>Medicamentos</span><strong>{patientMedications.length}</strong></div>
                </div>
                <div className="next-patient-dose">
                  <span>Próxima dose</span>
                  <strong>{nextDose ? `${nextDose.time} ${nextDose.name}` : "Nenhuma"}</strong>
                </div>
                <p className="patient-access-line">
                  Acesso: {patient.accessCode ? <code>{patient.accessCode}</code> : <span>ainda não gerado</span>}
                </p>
                <div className="patient-card-actions">
                  <Button variant="secondary" disabled={generating === patient.id} onClick={() => void generateAccess(patient.id, patient.name)} ariaLabel={`Gerar acesso de ${patient.name}`}>
                    <KeyRound /> {generating === patient.id ? "Gerando..." : patient.accessCode ? "Gerar novo acesso" : "Gerar acesso"}
                  </Button>
                  <Button variant="secondary" onClick={() => setActivePatientId(patient.id)} ariaLabel={`Selecionar ${patient.name}`}>{activePatientId === patient.id ? "Paciente selecionado" : "Ver rotina"}</Button>
                </div>
              </Card>
            )
          })}
          {filteredPatients.length === 0 && <p role="status">{patients.length ? "Nenhum paciente encontrado." : "Nenhum paciente cadastrado. Use Novo paciente para começar."}</p>}
        </div>
      </main>
    </CaregiverShell>
  )
}
