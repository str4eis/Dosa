import {
  Contrast,
  Settings,
  ShieldCheck,
  Type,
  UserRound,
  Volume2,
} from "lucide-react"
import { Button, Card, Logo, StatusBadge } from "../components/UI"
import PatientNavigation from "../components/PatientNavigation"
import { FontScale, useMedication } from "../context/MedicationContext"

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <input
      type="checkbox"
      className="toggle toggle-primary toggle-lg"
      role="switch"
      checked={checked}
      aria-label={label}
      onChange={onChange}
    />
  )
}

export default function PatientSettings() {
  const {
    fontScale,
    setFontScale,
    voiceAlerts,
    setVoiceAlerts,
    highContrast,
    setHighContrast,
    alarmVolume,
    setAlarmVolume,
    activePatient,
    user,
    logout,
  } = useMedication()

  const readPreview = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance("Seu Antônio, hora da Losartana."),
      )
    }
  }

  return (
    <div className="patient-page settings-page">
      <header className="patient-header">
        <div>
          <Logo />
          <span>Modo Paciente</span>
        </div>
      </header>
      <main className="patient-main">
        <div className="settings-title">
          <span>
            <Settings />
          </span>
          <div>
            <h1>Ajustes & Conforto</h1>
            <p>Configure o som, letras e contatos da sua família</p>
          </div>
        </div>
        <Card className="patient-identity" accent="brand">
          <span className="patient-avatar-icon" aria-hidden="true">
            <UserRound />
          </span>
          <h2>
            {activePatient?.name ?? "Nenhum paciente cadastrado"}{" "}
            {activePatient?.age != null && <StatusBadge status="info">{activePatient.age} anos</StatusBadge>}
          </h2>
          <div>
            <span>
              Conta: {user?.name}
            </span>
          </div>
        </Card>

        <Card className="setting-card">
          <div className="setting-heading">
            <span className="icon-tile icon-tile-blue">
              <Type />
            </span>
            <div>
              <h2>Tamanho das letras</h2>
              <p>Ajuste para facilitar a sua leitura</p>
            </div>
            <StatusBadge status="success">
              Ativo:{" "}
              {fontScale === "xlarge"
                ? "Muito grande"
                : fontScale === "large"
                  ? "Grande"
                  : "Normal"}
            </StatusBadge>
          </div>
          <div
            className="join mt-4 w-full"
            role="radiogroup"
            aria-label="Tamanho das letras"
          >
            {([
              ["normal", "A", "Normal"],
              ["large", "A", "Grande"],
              ["xlarge", "A+", "Muito grande"],
            ] as [FontScale, string, string][]).map(
              ([value, letter, label]) => (
                <button
                  key={value}
                  className={`btn join-item h-auto flex-1 flex-col py-3 ${
                    fontScale === value ? "btn-primary" : "btn-outline"
                  }`}
                  onClick={() => setFontScale(value)}
                  role="radio"
                  aria-checked={fontScale === value}
                  aria-label={`Tamanho ${label}`}
                >
                  <strong className="text-lg">{letter}</strong>
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ),
            )}
          </div>
        </Card>

        <Card className="setting-card">
          <div className="setting-heading">
            <span className="icon-tile icon-tile-blue">
              <Volume2 />
            </span>
            <div>
              <h2>Avisos em voz alta</h2>
              <p>Ler em voz clara o nome e a cor de cada remédio.</p>
            </div>
            <Toggle
              checked={voiceAlerts}
              onChange={() => setVoiceAlerts(!voiceAlerts)}
              label="Ativar avisos em voz alta"
            />
          </div>
          <Button
            variant="secondary"
            onClick={readPreview}
            ariaLabel="Ouvir exemplo do aviso em voz alta"
          >
            <Volume2 /> Ouvir exemplo: "Seu Antônio, hora da Losartana"
          </Button>
        </Card>

        <Card className="setting-card">
          <div className="setting-heading">
            <span className="icon-tile icon-tile-blue">
              <Volume2 />
            </span>
            <div>
              <h2>Volume do despertador</h2>
              <p>Som que toca na caixa e no telefone.</p>
            </div>
          </div>
          <div className="join mt-3 w-full">
            <button
              className={`btn join-item flex-1 ${
                alarmVolume === "medium" ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setAlarmVolume("medium")}
              aria-label="Volume médio"
              aria-pressed={alarmVolume === "medium"}
            >
              Médio (normal)
            </button>
            <button
              className={`btn join-item flex-1 ${
                alarmVolume === "high" ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setAlarmVolume("high")}
              aria-label="Volume alto"
              aria-pressed={alarmVolume === "high"}
            >
              Alto (forte)
            </button>
          </div>
        </Card>

        <Card className="setting-card">
          <div className="setting-heading">
            <span className="icon-tile icon-tile-blue">
              <Contrast />
            </span>
            <div>
              <h2>Alto contraste</h2>
              <p>Bordas mais escuras e fundos nítidos.</p>
            </div>
            <Toggle
              checked={highContrast}
              onChange={() => setHighContrast(!highContrast)}
              label="Ativar modo alto contraste"
            />
          </div>
        </Card>

        <Card className="support-card">
          <ShieldCheck />
          <h2>Precisa de ajuda com o aplicativo?</h2>
          <p>
            Qualquer dúvida, peça ajuda ao seu cuidador.
          </p>
          <Button variant="secondary" onClick={() => { void logout() }} ariaLabel="Sair da conta">
            Sair da conta
          </Button>
        </Card>
      </main>
      <PatientNavigation />
    </div>
  )
}
