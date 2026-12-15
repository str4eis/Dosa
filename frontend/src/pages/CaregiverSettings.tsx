import {
  BellRing,
  FileDown,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
} from "lucide-react"
import CaregiverShell from "../components/CaregiverShell"
import { Button, Card, StatusBadge } from "../components/UI"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverSettings() {
  const { activePatient, logout } = useMedication()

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
                <p>Essas integrações ainda não estão disponíveis.</p>
              </div>
              <StatusBadge status="warning">Indisponível</StatusBadge>
            </div>
            <div className="settings-list-row">
              <MessageCircle />
              <span>Alertas via WhatsApp</span>
              <strong>Indisponível</strong>
            </div>
            <div className="settings-list-row">
              <ShieldCheck />
              <span>Chamada de emergência</span>
              <strong>Indisponível</strong>
            </div>
          </Card>
          <Card className="report-export-card">
            <FileDown />
            <h2>Exportação & relatórios</h2>
            <p>
              Gere um resumo dos horários de {activePatient?.name ?? "um paciente"} para a
              próxima consulta.
            </p>
            <Button
              onClick={() => window.print()}
              ariaLabel="Exportar relatório mensal em PDF"
            >
              <FileDown /> Exportar relatório em PDF
            </Button>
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
              A conta acessa os pacientes cadastrados por ela. O vínculo entre
              contas ainda não está disponível.
            </p>
            <Button variant="secondary" onClick={() => { void logout() }} ariaLabel="Sair da conta">Sair da conta</Button>
          </Card>
        </div>
      </main>
    </CaregiverShell>
  )
}
