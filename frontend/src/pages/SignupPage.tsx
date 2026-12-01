import {
  ArrowRight,
  Check,
  HeartHandshake,
  LockKeyhole,
  UserRound,
} from "lucide-react"
import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button, IconTile, Logo } from "../components/UI"
import { useMedication } from "../context/MedicationContext"
import { api, type AuthResponse } from "../services/api"

export default function SignupPage() {
  const [searchParams] = useSearchParams()
  const requestedProfile = searchParams.get("perfil")
  const [profile, setProfile] = useState<"patient" | "caregiver">(
    requestedProfile === "caregiver" ? "caregiver" : "patient",
  )
  const { authenticate } = useMedication()
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const continueToApp = async (event: FormEvent) => {
    event.preventDefault()
    if (loading) return
    const patient = profile === "patient"
    setLoading(true)
    setError("")
    try {
      const session = await api<AuthResponse>("/register", {
        method: "POST", public: true, body: { name, email, password },
      })
      authenticate(session, patient ? "paciente" : "cuidador")
      navigate(patient ? "/paciente/home" : "/cuidador/dashboard")
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível criar a conta.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <header className="simple-header">
        <Logo />
        <span className="secure-pill">
          <LockKeyhole /> Acesso seguro
        </span>
      </header>
      <main className="auth-main">
        <div className="section-heading text-center">
          <span className="eyebrow">Cadastro rápido</span>
          <h1>Como você deseja utilizar a DOSA hoje?</h1>
          <p>
            Escolha o perfil para adaptar o tamanho dos botões, a navegação e os
            alertas. A conta criada é de cuidador; o modo paciente usa os
            pacientes cadastrados nessa conta.
          </p>
        </div>

        <div
          className="profile-grid"
          role="radiogroup"
          aria-label="Escolha seu perfil"
        >
          <button
            type="button"
            className={`profile-card ${
              profile === "patient" ? "selected" : ""
            }`}
            onClick={() => setProfile("patient")}
            role="radio"
            aria-checked={profile === "patient"}
            aria-label="Sou paciente"
          >
            <IconTile icon={UserRound} />
            <div>
              <h2>Sou Paciente</h2>
              <p>
                Quero ver meus remédios com botões grandes e confirmar minhas
                doses sem complicação.
              </p>
              <strong>Modo acessível e simplificado</strong>
            </div>
            {profile === "patient" && <Check aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={`profile-card caregiver ${
              profile === "caregiver" ? "selected" : ""
            }`}
            onClick={() => setProfile("caregiver")}
            role="radio"
            aria-checked={profile === "caregiver"}
            aria-label="Sou cuidador ou familiar"
          >
            <IconTile icon={HeartHandshake} tone="mint" />
            <div>
              <h2>Sou Cuidador ou Familiar</h2>
              <p>
                Quero gerenciar medicamentos, horários, pacientes e alertas de
                dose.
              </p>
              <strong>Dashboard clínico e relatórios</strong>
            </div>
            {profile === "caregiver" && <Check aria-hidden="true" />}
          </button>
        </div>

        <div className="login-card card">
          <form onSubmit={continueToApp}>
            <p>Perfil selecionado: <strong>{profile === "patient" ? "Paciente" : "Cuidador ou familiar"}</strong></p>
            <label>Nome <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required maxLength={255} /></label>
            <label>E-mail <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={255} /></label>
            <label>Senha (mínimo de 8 caracteres) <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required /></label>
            {error && <p role="alert">{error}</p>}
            <Button type="submit" disabled={loading} ariaLabel="Criar conta">
              {loading ? "Criando conta..." : "Criar conta"} <ArrowRight />
            </Button>
          </form>
        </div>
        <p className="auth-login">
          Já tem uma conta?{" "}
          <button
            type="button"
            aria-label="Ir para a tela de login"
            onClick={() => navigate("/login")}
          >
            Entrar agora
          </button>
        </p>
      </main>
    </div>
  )
}
