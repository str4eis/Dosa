import { ArrowRight, KeyRound, LockKeyhole } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Button, Logo } from "../components/UI"
import { useMedication } from "../context/MedicationContext"
import { api, type AuthResponse } from "../services/api"

export default function SignupPage() {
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
    setLoading(true)
    setError("")
    try {
      const session = await api<AuthResponse>("/register", {
        method: "POST",
        public: true,
        body: { name, email, password },
      })
      authenticate(session, "cuidador")
      navigate("/cuidador/dashboard")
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
        <span className="badge badge-outline badge-secondary gap-2 py-3">
          <LockKeyhole /> Acesso seguro
        </span>
      </header>
      <main className="auth-main">
        <div className="section-heading text-center">
          <span className="badge badge-outline badge-secondary gap-2 px-4 py-3">
            Conta de cuidador
          </span>
          <h1>Crie sua conta de cuidador.</h1>
          <p>
            A conta do cuidador gerencia os pacientes. Cada paciente recebe um
            código e um PIN de acesso gerados por você, sem precisar de e-mail.
          </p>
        </div>

        <div className="login-card card border border-base-300 bg-base-100">
          <form onSubmit={continueToApp}>
            <p className="flex items-center gap-2 text-sm text-base-content/70">
              <KeyRound className="size-4 text-secondary" aria-hidden="true" />
              Você poderá cadastrar quantos pacientes precisar.
            </p>
            <label>
              Nome
              <input
                className="input input-bordered w-full"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
                maxLength={255}
              />
            </label>
            <label>
              E-mail
              <input
                className="input input-bordered w-full"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                maxLength={255}
              />
            </label>
            <label>
              Senha (mínimo de 8 caracteres)
              <input
                className="input input-bordered w-full"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            {error && <p role="alert" className="alert alert-error text-sm">{error}</p>}
            <Button type="submit" disabled={loading} ariaLabel="Criar conta de cuidador">
              {loading ? "Criando conta..." : "Criar conta de cuidador"} <ArrowRight />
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
