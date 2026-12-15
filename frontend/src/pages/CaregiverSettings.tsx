import {
  BellRing,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
} from "lucide-react"
import { useEffect, useState } from "react"
import CaregiverShell from "../components/CaregiverShell"
import { Button, Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"
import { api } from "../services/api"

interface NotificationPreferences { reminder_enabled: boolean; overdue_enabled: boolean; caregiver_confirmations: boolean; wellbeing_prompt: boolean; web_push_enabled: boolean }

export default function CaregiverSettings() {
  const { activePatient, logout } = useMedication()
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { api<NotificationPreferences>("/notification-preferences").then(setPreferences).catch(() => setPreferences(null)) }, [])

  const toggle = async (key: keyof NotificationPreferences) => {
    if (!preferences || saving) return
    if (key === "web_push_enabled" && !preferences.web_push_enabled) {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        setPreferences({ ...preferences, web_push_enabled: false })
        return
      }
      const permission = await Notification.requestPermission()
      if (permission !== "granted") return
      await navigator.serviceWorker.register("/sw.js")
    }
    const next = { ...preferences, [key]: !preferences[key] }
    setPreferences(next)
    setSaving(true)
    try { await api<NotificationPreferences>("/notification-preferences", { method: "PATCH", body: { [key]: next[key] } }) }
    catch { setPreferences(preferences) }
    finally { setSaving(false) }
  }

  return (
    <CaregiverShell>
      <main className="caregiver-content-page settings-caregiver">
        <div className="content-page-header">
          <div>
            <span className="page-kicker">Configurações do cuidador</span>
            <h1>Ajustes & Relatórios</h1>
            <p>Gerencie alertas e documentos do acompanhamento familiar.</p>
          </div>
        </div>
        <div className="caregiver-settings-grid">
          <Card>
            <div className="settings-card-title">
              <BellRing />
              <div>
                <h2>Notificações & alertas</h2>
                <p>Escolha quando o Dosa deve lembrar você e sua família.</p>
              </div>
              <StatusBadge status="success">Configurável</StatusBadge>
            </div>
            {preferences && <div className="grid gap-2">
              {([["reminder_enabled", "Lembrete no horário"], ["overdue_enabled", "Aviso depois do atraso"], ["caregiver_confirmations", "Confirmações para cuidadores"], ["wellbeing_prompt", "Perguntar como estou"]] as [keyof NotificationPreferences, string][]).map(([key, label]) => <label key={key} className="settings-list-row cursor-pointer"><MessageCircle aria-hidden="true" /><span>{label}</span><input type="checkbox" className="toggle toggle-primary" checked={preferences[key]} onChange={() => void toggle(key)} aria-label={label} /></label>)}
              <label className="settings-list-row cursor-pointer"><BellRing aria-hidden="true" /><span>Ativar notificações deste navegador</span><input type="checkbox" className="toggle toggle-primary" checked={preferences.web_push_enabled} onChange={() => void toggle("web_push_enabled")} aria-label="Ativar notificações deste navegador" /></label>
            </div>}
          </Card>
          <Card className="report-export-card">
            <ShieldCheck />
            <h2>Exportação & relatórios</h2>
            <p>
              Consulte o histórico de {activePatient?.name ?? "um paciente"} na tela e use a captura para levar à próxima consulta.
            </p>
            <Button variant="secondary" onClick={() => window.print()} ariaLabel="Imprimir relatório na tela">Imprimir tela</Button>
          </Card>
          <Card>
            <div className="settings-card-title">
              <LockKeyhole />
              <div>
                <h2>Privacidade & LGPD</h2>
                <p>Dados protegidos e acesso controlado.</p>
              </div>
            </div>
            <p className="settings-copy">
              Cada vínculo define o que a outra pessoa pode acompanhar. Você pode revisar ou revogar esses acessos pela central de cuidados.
            </p>
            <Button variant="secondary" onClick={() => { void logout() }} ariaLabel="Sair da conta">Sair da conta</Button>
          </Card>
        </div>
      </main>
    </CaregiverShell>
  )
}
