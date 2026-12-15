import { CheckCircle2, Clock3, History, MinusCircle } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import PatientNavigation from "../components/PatientNavigation"
import { Card, Logo, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"
import { api } from "../services/api"

interface Occurrence {
  id: number
  scheduled_for: string
  status: "scheduled" | "overdue" | "taken" | "skipped"
  taken_at: string | null
  recorded_at: string | null
  medication: { id: number; name: string; dosage: string; instructions?: string | null }
  recorder?: { id: number; name: string } | null
}

type DayStatus = "complete" | "partial" | "pending" | "empty"

function dateKey(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value
  return date.toISOString().slice(0, 10)
}

function dayLabel(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })
}

export default function PatientHistory() {
  const { history, activePatient } = useMedication()
  const [occurrences, setOccurrences] = useState<Occurrence[]>([])
  const [selectedDay, setSelectedDay] = useState(dateKey(new Date()))
  const [loading, setLoading] = useState(true)
  const patientHistory = history.filter((item) => item.patientId === activePatient?.id)

  useEffect(() => {
    let mounted = true
    const today = new Date()
    const from = new Date(today)
    from.setDate(today.getDate() - 34)
    setLoading(true)
    api<Occurrence[]>(`/dose-occurrences?from=${dateKey(from)}&to=${dateKey(today)}`)
      .then((data) => { if (mounted) setOccurrences(data) })
      .catch(() => { if (mounted) setOccurrences([]) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [activePatient?.id])

  const days = useMemo(() => Array.from({ length: 35 }, (_, index) => {
    const date = new Date()
    date.setHours(12, 0, 0, 0)
    date.setDate(date.getDate() - (34 - index))
    return dateKey(date)
  }), [])

  const grouped = useMemo(() => occurrences.reduce<Record<string, Occurrence[]>>((result, occurrence) => {
    const key = dateKey(occurrence.scheduled_for)
    result[key] = [...(result[key] ?? []), occurrence]
    return result
  }, {}), [occurrences])

  const statusFor = (day: string): DayStatus => {
    const items = grouped[day] ?? []
    if (!items.length) return "empty"
    if (items.every((item) => item.status === "taken")) return "complete"
    if (items.some((item) => item.status === "taken")) return "partial"
    return "pending"
  }

  const selectedOccurrences = grouped[selectedDay] ?? []
  const totalTaken = occurrences.filter((item) => item.status === "taken").length
  const total = occurrences.length
  const statusText: Record<DayStatus, string> = {
    complete: "Todas as doses confirmadas",
    partial: "Confirmação parcial",
    pending: "Dose sem confirmação",
    empty: "Sem dose prevista",
  }

  return (
    <div className="patient-page">
      <header className="patient-header"><div><Logo /><span>Status dos medicamentos</span></div></header>
      <main className="patient-main">
        <div className="settings-title"><span><History /></span><div><h1>Histórico</h1><p>Acompanhe sua rotina e leve estes dados para a consulta.</p></div></div>
        <Card className="history-summary">
          <div><span>Adesão nos últimos 35 dias</span><strong>{totalTaken} de {total}</strong></div>
          <progress className="progress progress-success w-full" value={total ? (totalTaken / total) * 100 : 0} max={100} aria-label="Percentual de doses confirmadas" />
          <p>{loading ? "Carregando ocorrências..." : total ? `${Math.round((totalTaken / total) * 100)}% das doses foram registradas como tomadas.` : "Ainda não há ocorrências datadas para este período."}</p>
        </Card>

        <Card className="history-summary">
          <div className="mb-3 flex items-center justify-between gap-3"><div><strong>Visão dos dias</strong><p className="text-sm text-base-content/65">Selecione um dia para ver horários e registros.</p></div><span className="text-xs text-base-content/60">35 dias</span></div>
          <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="Histórico diário de doses">
            {days.map((day) => {
              const status = statusFor(day)
              const active = selectedDay === day
              const color = status === "complete" ? "bg-success" : status === "partial" ? "bg-warning" : status === "pending" ? "bg-error/70" : "bg-base-300"
              return <button key={day} type="button" role="gridcell" aria-label={`${dayLabel(day)}: ${statusText[status]}`} aria-pressed={active} title={`${dayLabel(day)} — ${statusText[status]}`} onClick={() => setSelectedDay(day)} className={`h-8 rounded-sm border-2 transition-transform hover:scale-105 ${color} ${active ? "border-secondary ring-2 ring-secondary/30" : "border-transparent"}`} />
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-base-content/70" aria-label="Legenda do histórico">
            {([["bg-success", "Completo"], ["bg-warning", "Parcial"], ["bg-error/70", "Sem confirmação"], ["bg-base-300", "Sem dose"]] as const).map(([color, label]) => <span key={label} className="inline-flex items-center gap-1.5"><i className={`size-2.5 rounded-sm ${color}`} aria-hidden="true" />{label}</span>)}
          </div>
        </Card>

        <Card className="history-summary">
          <div className="mb-3 flex items-center justify-between"><div><strong>{dayLabel(selectedDay)}</strong><p className="text-sm text-base-content/65">{statusText[statusFor(selectedDay)]}</p></div><StatusBadge status={statusFor(selectedDay) === "complete" ? "success" : "warning"}>{selectedOccurrences.length} {selectedOccurrences.length === 1 ? "dose" : "doses"}</StatusBadge></div>
          <section className="grid gap-2" aria-label={`Doses de ${dayLabel(selectedDay)}`}>
            {selectedOccurrences.map((occurrence) => <article key={occurrence.id} className="flex items-center gap-3 rounded-box border border-base-300 p-3">
              {occurrence.status === "taken" ? <CheckCircle2 className="text-success" aria-hidden="true" /> : occurrence.status === "skipped" ? <MinusCircle className="text-error" aria-hidden="true" /> : <Clock3 className="text-warning" aria-hidden="true" />}
              <div className="min-w-0 flex-1"><strong className="block">{new Date(occurrence.scheduled_for).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · {occurrence.medication.name}</strong><span className="text-sm text-base-content/65">{occurrence.medication.dosage} · {occurrence.status === "taken" && occurrence.taken_at ? `Tomado às ${new Date(occurrence.taken_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : occurrence.status === "skipped" ? "Marcado como não tomado" : "Aguardando confirmação"}</span></div>
              {occurrence.recorder && <span className="text-right text-xs text-base-content/55">Registrado por<br /><strong>{occurrence.recorder.name}</strong></span>}
            </article>)}
            {!selectedOccurrences.length && <p className="py-3 text-sm text-base-content/65">Nenhuma dose prevista neste dia.</p>}
          </section>
        </Card>

        {!occurrences.length && patientHistory.map((item) => <Card key={item.id} accent={item.status === "taken" ? "success" : "warning"} className="history-dose-card med-card-colored"><div className="history-time"><strong>{item.scheduledTime}</strong><span>Horário cadastrado</span></div><div><h2>{item.medicationName} {item.dosage}</h2><StatusBadge status={item.status === "taken" ? "success" : "warning"}>{item.status === "taken" ? <CheckCircle2 /> : <Clock3 />}{item.status === "taken" ? "Confirmado" : "Aguardando horário"}</StatusBadge></div></Card>)}
        {!activePatient && <p role="status">Nenhum paciente cadastrado nesta conta.</p>}
      </main>
      <PatientNavigation />
    </div>
  )
}
