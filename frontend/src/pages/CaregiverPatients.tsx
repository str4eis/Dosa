import { Check, Copy, KeyRound, Search, UserPlus } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { useEffect, useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import CaregiverShell from "../components/CaregiverShell"
import { Button, Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"
import { api } from "../services/api"

interface HealthProfile { id: number; name: string; type: "person" | "animal"; age?: number | null; species?: string | null; is_dependent?: boolean }
interface ProfileAccess { profileName: string; code: string; pin: string; access_uri?: string }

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
  const [profiles, setProfiles] = useState<HealthProfile[]>([])
  const [inviteProfile, setInviteProfile] = useState<HealthProfile | null>(null)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteSaving, setInviteSaving] = useState(false)
  const [inviteMessage, setInviteMessage] = useState("")
  const [profileAccess, setProfileAccess] = useState<ProfileAccess | null>(null)
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  const filteredPatients = patients.filter((patient) =>
    normalize(patient.name).includes(normalize(search.trim())),
  )

  useEffect(() => {
    api<HealthProfile[]>("/health-profiles").then(setProfiles).catch(() => setProfiles([]))
  }, [])

  const invite = async (event: FormEvent) => {
    event.preventDefault()
    if (!inviteProfile || inviteSaving) return
    setInviteSaving(true)
    setInviteMessage("")
    try {
      await api(`/health-profiles/${inviteProfile.id}/relationships`, {
        method: "POST", body: { email: inviteEmail, role: "caregiver", can_read_profile: true, can_administer_doses: true },
      })
      setInviteMessage(`Convite enviado para ${inviteEmail}.`)
      setInviteEmail("")
    } catch (reason) {
      setInviteMessage(reason instanceof Error ? reason.message : "Não foi possível enviar o convite.")
    } finally { setInviteSaving(false) }
  }

  const generateProfileAccess = async (profile: HealthProfile) => {
    try {
      const access = await api<{ code: string; pin: string; access_uri?: string }>(`/health-profiles/${profile.id}/access`, { method: "POST" })
      setProfileAccess({ profileName: profile.name, ...access })
    } catch (reason) { setInviteMessage(reason instanceof Error ? reason.message : "Não foi possível gerar o acesso.") }
  }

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
    const text = `Acesso DOSA de ${access.patientName}\nCódigo: ${access.code}\nPIN: ${access.pin}\nAbra o QR Code ou entre em ${window.location.origin}/login.`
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
              <div className="flex items-center gap-3"><QRCodeSVG value={`${window.location.origin}/login?code=${encodeURIComponent(access.code)}&pin=${encodeURIComponent(access.pin)}`} size={96} bgColor="#ffffff" fgColor="#073b4c" includeMargin aria-label="QR Code para acesso do paciente" /><span className="text-sm">Escaneie para abrir o acesso preenchido.</span></div>
            </div>
            <p className="text-sm">
              O QR Code abre o acesso do paciente já preenchido com o código e o PIN.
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
        {!!profiles.length && <section className="mb-6" aria-labelledby="health-profiles-title">
          <div className="mb-3"><span className="page-kicker">Uma conta, vários cuidados</span><h2 id="health-profiles-title" className="text-2xl font-bold">Perfis de saúde</h2><p className="text-base-content/70">Seus perfis pessoais, dependentes e animais ficam juntos, com acessos separados.</p></div>
          <div className="grid gap-3 md:grid-cols-2">
            {profiles.map((profile) => <Card key={profile.id} className="patient-detail-card">
              <div className="patient-card-heading"><div className="avatar avatar-placeholder"><div className="w-11 rounded-full bg-secondary text-secondary-content"><span className="text-sm font-bold">{profile.name.slice(0, 1).toUpperCase()}</span></div></div><div><h2>{profile.name}</h2><p>{profile.type === "animal" ? `${profile.species || "Animal"} · Tutor` : profile.is_dependent ? "Pessoa dependente" : "Perfil pessoal"}</p></div><StatusBadge status="success">Próprio</StatusBadge></div>
              <div className="patient-card-actions"><Button variant="secondary" onClick={() => setInviteProfile(profile)} ariaLabel={`Compartilhar cuidados de ${profile.name}`}><UserPlus /> Compartilhar cuidados</Button>{profile.is_dependent && <Button variant="secondary" onClick={() => void generateProfileAccess(profile)} ariaLabel={`Gerar acesso de ${profile.name}`}><KeyRound /> Gerar QR</Button>}</div>
            </Card>)}
          </div>
        </section>}
        {profileAccess && <Card className="patient-access-panel mb-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="badge badge-success">Acesso simplificado</span><h2 className="mt-2">Acesso de {profileAccess.profileName}</h2><p>O QR Code abre o login preenchido neste dispositivo.</p></div><Button variant="ghost" onClick={() => setProfileAccess(null)} ariaLabel="Fechar acesso simplificado">Fechar</Button></div><div className="access-credentials"><div><span>Código</span><code>{profileAccess.code}</code></div><div><span>PIN</span><code>{profileAccess.pin}</code></div><QRCodeSVG value={`${window.location.origin}/login?code=${encodeURIComponent(profileAccess.code)}&pin=${encodeURIComponent(profileAccess.pin)}`} size={104} bgColor="#ffffff" fgColor="#073b4c" includeMargin aria-label="QR Code de acesso simplificado" /></div></Card>}
        {inviteProfile && <Card className="login-card mb-6"><form onSubmit={invite}><h2>Compartilhar cuidados de {inviteProfile.name}</h2><p className="text-sm text-base-content/65">A pessoa convidada terá sua própria conta e poderá acompanhar apenas o que você autorizar.</p><label>E-mail do convidado<input className="input input-bordered w-full" type="email" required value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} /></label><p className="rounded-box bg-base-200 p-3 text-sm">Permissões iniciais: visualizar o perfil e registrar doses. Alterar tratamentos permanece sob sua autorização.</p>{inviteMessage && <p role="status" className="text-sm">{inviteMessage}</p>}<div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setInviteProfile(null)} ariaLabel="Cancelar convite">Cancelar</Button><Button type="submit" disabled={inviteSaving} ariaLabel="Enviar convite">{inviteSaving ? "Enviando..." : "Enviar convite"}</Button></div></form></Card>}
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
