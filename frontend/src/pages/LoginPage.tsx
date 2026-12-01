import { LockKeyhole, LogIn, Mail, ShieldCheck, UserRound } from "lucide-react"
import { FormEvent, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button, Card, Logo } from "../components/UI"
import { useMedication, UserRole } from "../context/MedicationContext"
import { api, type AuthResponse } from "../services/api"

export default function LoginPage() {
  const [role, setRole] = useState<Exclude<UserRole, null>>("paciente")
  const { authenticate } = useMedication()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError("")
    try {
      const session = await api<AuthResponse>("/login", {
        method: "POST", public: true, body: { email, password },
      })
      authenticate(session, role)
      navigate(role === "paciente" ? "/paciente/home" : "/cuidador/dashboard")
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível entrar.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page login-page">
      <header className="simple-header">
        <Logo />
        <span className="secure-pill">
          <ShieldCheck /> Ambiente de demonstração
        </span>
      </header>
      <main className="login-main">
        <div className="section-heading text-center">
          <span className="eyebrow">
            <LockKeyhole /> Acesso DOSA
          </span>
          <h1>Entre na sua conta</h1>
          <p>
            Use sua conta de cuidador e escolha o modo de visualização.
          </p>
        </div>
        <Card className="login-card">
          <form onSubmit={submit}>
            <label>
              Perfil de acesso
              <select
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as Exclude<UserRole, null>)
                }
                aria-label="Selecionar perfil de demonstração"
              >
                <option value="paciente">
                  Paciente (Modo Acessível / Botões Gigantes)
                </option>
                <option value="cuidador">
                  Cuidador (Dashboard / Gestão de Doses)
                </option>
              </select>
            </label>
            <label>
              E-mail
              <span className="input-with-icon">
                <Mail aria-hidden="true" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </span>
            </label>
            <label>
              Senha
              <span className="input-with-icon">
                <LockKeyhole aria-hidden="true" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </span>
            </label>
            <div className="selected-login-profile" role="status">
              <UserRound />
              <div>
                <span>Você entrará como</span>
                <strong>
                  {role === "paciente" ? "Modo paciente" : "Modo cuidador"}
                </strong>
              </div>
            </div>
            {error && <p role="alert">{error}</p>}
            <Button type="submit" disabled={loading} ariaLabel="Entrar no perfil selecionado">
              <LogIn /> {loading ? "Entrando..." : "Entrar"}
            </Button>
            <Button variant="secondary" disabled={loading} onClick={() => {
              setEmail("cuidador@dosa.com")
              setPassword("senha123")
            }} ariaLabel="Preencher credenciais de demonstração">
              Acesso Rápido Demo
            </Button>
          </form>
        </Card>
      </main>
    </div>
  )
}
