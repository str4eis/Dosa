import { ClipboardList, HeartPulse, Save, Stethoscope } from "lucide-react"
import { useEffect, useState } from "react"
import { Button, Card, Logo, StatusBadge } from "../components/UI"
import { api } from "../services/api"

interface Treatment { id: number; name: string; purpose: string | null; status: "active" | "paused" | "completed"; notes: string | null; profile: { id: number; name: string; type: "person" | "animal" } }
interface ReportSummary { scheduled: number; taken: number; pending: number; adherence: number | null }

export default function ProfessionalDashboard() {
  const [treatments, setTreatments] = useState<Treatment[]>([])
  const [editing, setEditing] = useState<number | null>(null)
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [reports, setReports] = useState<Record<number, ReportSummary>>({})

  useEffect(() => { api<Treatment[]>("/treatments").then(setTreatments).catch(() => setTreatments([])) }, [])

  const save = async (treatment: Treatment) => {
    if (saving) return
    setSaving(true)
    try {
      const updated = await api<Treatment>(`/treatments/${treatment.id}`, { method: "PATCH", body: { name: treatment.name, purpose: treatment.purpose, status: treatment.status, notes, change_reason: notes } })
      setTreatments((current) => current.map((item) => item.id === updated.id ? { ...item, ...updated } : item))
      setEditing(null)
      setMessage(`Tratamento de ${treatment.profile.name} atualizado.`)
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Não foi possível atualizar o tratamento.") }
    finally { setSaving(false) }
  }

  const loadReport = async (treatment: Treatment) => {
    try {
      const report = await api<{ summary: ReportSummary }>(`/treatments/${treatment.id}/report`)
      setReports((current) => ({ ...current, [treatment.id]: report.summary }))
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Não foi possível carregar o relatório.") }
  }

  return <div className="caregiver-page"><header className="caregiver-header"><div className="caregiver-header-top"><div><Logo /><small>Acompanhamento profissional</small></div><Stethoscope className="size-7 text-secondary" aria-hidden="true" /></div></header><main className="caregiver-content-page">
    <div className="content-page-header"><div><span className="page-kicker">Área profissional</span><h1>Pacientes acompanhados</h1><p>Veja adesão, tratamentos ativos e alterações autorizadas.</p></div></div>
    {message && <p role="status" className="alert alert-info mb-4">{message}</p>}
    <div className="grid gap-4 md:grid-cols-2">{treatments.map((treatment) => <Card key={treatment.id} className="patient-detail-card">
      <div className="patient-card-heading"><div className="avatar avatar-placeholder"><div className="w-11 rounded-full bg-secondary text-secondary-content"><HeartPulse className="m-auto size-5" aria-hidden="true" /></div></div><div><h2>{treatment.profile.name}</h2><p>{treatment.profile.type === "animal" ? "Perfil animal" : "Paciente"}</p></div><StatusBadge status={treatment.status === "active" ? "success" : "warning"}>{treatment.status === "active" ? "Ativo" : treatment.status === "paused" ? "Pausado" : "Concluído"}</StatusBadge></div>
      <div className="mt-4 rounded-box bg-base-200 p-3"><strong>{treatment.name}</strong>{treatment.purpose && <p className="text-sm text-base-content/65">{treatment.purpose}</p>}{editing === treatment.id && <textarea className="textarea textarea-bordered mt-3 w-full" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Justificativa ou observação da alteração" aria-label="Observação da alteração" />}{treatment.notes && editing !== treatment.id && <p className="mt-2 text-sm text-base-content/70">{treatment.notes}</p>}</div>
      {reports[treatment.id] && <div className="mt-3 grid grid-cols-3 gap-2 rounded-box bg-secondary/10 p-3 text-center text-sm"><span><strong className="block text-lg">{reports[treatment.id].adherence ?? "—"}%</strong>adesão</span><span><strong className="block text-lg">{reports[treatment.id].taken}</strong>tomadas</span><span><strong className="block text-lg">{reports[treatment.id].pending}</strong>pendentes</span></div>}
      <div className="patient-card-actions mt-3">{editing === treatment.id ? <Button disabled={saving} onClick={() => void save(treatment)} ariaLabel={`Salvar tratamento de ${treatment.profile.name}`}><Save /> {saving ? "Salvando..." : "Salvar alteração"}</Button> : <><Button variant="secondary" onClick={() => void loadReport(treatment)} ariaLabel={`Ver relatório de ${treatment.profile.name}`}><ClipboardList /> Ver relatório</Button><Button variant="secondary" onClick={() => { setEditing(treatment.id); setNotes(treatment.notes || "") }} ariaLabel={`Editar tratamento de ${treatment.profile.name}`}><ClipboardList /> Registrar acompanhamento</Button></>}</div>
    </Card>)}{!treatments.length && <Card><p>Nenhum tratamento compartilhado com esta conta ainda.</p></Card>}</div>
  </main></div>
}
