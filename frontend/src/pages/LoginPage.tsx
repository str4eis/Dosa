import {
  KeyRound,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { FormEvent, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSearchParams } from "react-router-dom"
import { Button, Card, Logo } from "../components/UI"
import { useMedication, UserRole } from "../context/MedicationContext"
import { api, type AuthResponse } from "../services/api"

export default function LoginPage() {
  const [searchParams] = useSearchParams()
  const [role, setRole] = useState<Exclude<UserRole, null>>("paciente")
  const { authenticate } = useMedication()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState(() => searchParams.get("code")?.toUpperCase() ?? "")
  const [pin, setPin] = useState(() => searchParams.get("pin") ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError("")
    try {
      const session = role === "paciente"
        ? await api<AuthResponse>("/patient/login", {
            method: "POST",
            public: true,
            body: { code, pin },
          })
        : await api<AuthResponse>("/login", {
            method: "POST",
            public: true,
            body: { email, password },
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
        <span className="badge badge-outline badge-secondary gap-2 py-3">
          <ShieldCheck /> Ambiente de demonstração
        </span>
      </header>
      <main className="login-main">
        <div className="section-heading text-center">
          <span className="badge badge-outline badge-secondary gap-2 px-4 py-3">
            <LockKeyhole /> Acesso DOSA
          </span>
          <h1>Entre na sua conta</h1>
          <p>
            Use a conta de cuidador ou o código de acesso gerado para o paciente.
          </p>
        </div>
        <Card className="login-card">
          <form onSubmit={submit}>
            <label>
              Tipo de acesso
              <select
                className="select select-bordered w-full"
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as Exclude<UserRole, null>)
                }
                aria-label="Selecionar tipo de acesso"
              >
                <option value="paciente">
                  Paciente (acesso com código e PIN)
                </option>
                <option value="cuidador">
                  Cuidador (dashboard / gestão de pacientes)
                </option>
              </select>
            </label>

            {role === "paciente" ? (
              <>
                <label>
                  Código de acesso
                  <span className="input input-bordered flex w-full items-center gap-2">
                    <KeyRound className="size-4 opacity-60" aria-hidden="true" />
                    <input
                      className="grow"
                      value={code}
                      onChange={(event) => setCode(event.target.value.toUpperCase())}
                      autoCapitalize="characters"
                      autoComplete="username"
                      spellCheck={false}
                      maxLength={20}
                      placeholder="DOSA-XXXXXX"
                      required
                    />
                  </span>
                </label>
                <label>
                  PIN
                  <span className="input input-bordered flex w-full items-center gap-2">
                    <LockKeyhole className="size-4 opacity-60" aria-hidden="true" />
                    <input
                      className="grow"
                      type="password"
                      value={pin}
                      onChange={(event) => setPin(event.target.value)}
                      inputMode="numeric"
                      autoComplete="current-password"
                      maxLength={12}
                      placeholder="6 dígitos"
                      required
                    />
                  </span>
                </label>
                <p className="text-sm text-base-content/75">
                  O código e o PIN são entregues pelo cuidador no cadastro do paciente.
                </p>
              </>
            ) : (
              <>
                <label>
                  E-mail
                  <span className="input input-bordered flex w-full items-center gap-2">
                    <Mail className="size-4 opacity-60" aria-hidden="true" />
                    <input
                      className="grow"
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
                  <span className="input input-bordered flex w-full items-center gap-2">
                    <LockKeyhole className="size-4 opacity-60" aria-hidden="true" />
                    <input
                      className="grow"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </span>
                </label>
              </>
            )}

            <div className="selected-login-profile" role="status">
              <UserRound />
              <div>
                <span>Você entrará como</span>
                <strong>
                  {role === "paciente" ? "Paciente" : "Cuidador"}
                </strong>
              </div>
            </div>
            {error && <p role="alert" className="alert alert-error text-sm">{error}</p>}
            <Button type="submit" disabled={loading} ariaLabel="Entrar no perfil selecionado">
              <LogIn /> {loading ? "Entrando..." : "Entrar"}
            </Button>
            <Button variant="secondary" disabled={loading} onClick={() => {
              if (role === "paciente") {
                setCode("DOSA-ANT01")
                setPin("123456")
              } else {
                setEmail("cuidador@dosa.com")
                setPassword("senha123")
              }
            }} ariaLabel={role === "paciente" ? "Preencher acesso demo" : "Preencher credenciais demo"}>
              {role === "paciente" ? "Preencher acesso demo" : "Preencher credenciais demo"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  )
}
