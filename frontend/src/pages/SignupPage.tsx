import { ArrowLeft, ArrowRight, Check, HeartPulse, LockKeyhole, PawPrint, UserRound } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Button, Logo } from "../components/UI"
import { useMedication } from "../context/MedicationContext"
import { api, type AuthResponse } from "../services/api"

type Goal = "self" | "family" | "animal" | "professional"

const goals: { value: Goal; title: string; description: string; icon: typeof UserRound }[] = [
  { value: "self", title: "Organizar meus medicamentos", description: "Criar uma rotina para mim", icon: UserRound },
  { value: "family", title: "Cuidar de alguém", description: "Acompanhar um familiar ou dependente", icon: HeartPulse },
  { value: "animal", title: "Cuidar de um animal", description: "Manter a rotina de um companheiro", icon: PawPrint },
  { value: "professional", title: "Acompanhar pacientes", description: "Usar o Dosa no trabalho", icon: HeartPulse },
]

export default function SignupPage() {
  const { authenticate } = useMedication()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [selectedGoals, setSelectedGoals] = useState<Goal[]>(["self"])
  const [profileName, setProfileName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const selectedAnimal = selectedGoals.includes("animal") && !selectedGoals.includes("self")
  const canContinue = step === 1 ? name.trim().length > 1 && email.trim().length > 0 && password.length >= 8
    : step === 2 ? selectedGoals.length > 0 : true

  const toggleGoal = (goal: Goal) => {
    setSelectedGoals((current) => current.includes(goal)
      ? current.filter((item) => item !== goal)
      : [...current, goal])
  }

  const finish = async (event: FormEvent) => {
    event.preventDefault()
    if (step < 3) {
      setStep((current) => current + 1)
      return
    }
    if (loading) return
    setLoading(true)
    setError("")
    try {
      const session = await api<AuthResponse>("/register", {
        method: "POST", public: true, body: { name, email, password },
      })
      authenticate(session, "cuidador")
      if (profileName.trim() && (selectedGoals.includes("self") || selectedGoals.includes("animal"))) {
        await api("/health-profiles", {
          method: "POST",
          body: {
            type: selectedAnimal ? "animal" : "person", name: profileName.trim(), is_dependent: false,
            ...(selectedAnimal ? { species: "animal" } : {}),
          },
        })
      }
      setStep(4)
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
        <span className="badge badge-outline badge-secondary gap-2 py-3"><LockKeyhole aria-hidden="true" /> Acesso seguro</span>
      </header>
      <main className="auth-main">
        <div className="section-heading text-center">
          <span className="badge badge-outline badge-secondary gap-2 px-4 py-3">Etapa {Math.min(step, 3)} de 3</span>
          <h1>{step === 1 ? "Crie sua conta." : step === 2 ? "Como podemos ajudar?" : step === 3 ? "Vamos preparar seu espaço." : "Tudo pronto."}</h1>
          <p>{step === 1 ? "Uma conta para organizar sua rotina e cuidar de quem importa." : step === 2 ? "Você poderá mudar essas escolhas depois, quando quiser." : step === 3 ? "Essa etapa é opcional. Você pode começar só explorando." : "Sua conta foi criada com segurança."}</p>
        </div>

        {step < 4 ? <div className="login-card card border border-base-300 bg-base-100">
          <form onSubmit={finish}>
            {step === 1 && <>
              <label>Nome<input className="input input-bordered w-full" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required maxLength={255} /></label>
              <label>E-mail<input className="input input-bordered w-full" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={255} /></label>
              <label>Senha (mínimo de 8 caracteres)<input className="input input-bordered w-full" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required /></label>
            </>}
            {step === 2 && <fieldset className="grid gap-3">
              <legend className="mb-1 text-sm font-semibold">Selecione tudo que fizer sentido para você.</legend>
              {goals.map(({ value, title, description, icon: Icon }) => {
                const active = selectedGoals.includes(value)
                return <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-box border p-3 transition-colors ${active ? "border-secondary bg-secondary/10" : "border-base-300"}`}>
                  <input type="checkbox" className="checkbox checkbox-secondary" checked={active} onChange={() => toggleGoal(value)} />
                  <Icon className="size-5 text-secondary" aria-hidden="true" />
                  <span><strong className="block">{title}</strong><small className="text-base-content/65">{description}</small></span>
                </label>
              })}
            </fieldset>}
            {step === 3 && <>
              <label>{selectedAnimal ? "Nome do animal" : "Seu nome no perfil de saúde"}<input className="input input-bordered w-full" value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder={selectedAnimal ? "Ex.: Thor" : name || "Ex.: Rafael"} maxLength={255} /></label>
              <p className="rounded-box bg-base-200 p-3 text-sm text-base-content/70">Você poderá adicionar familiares, dependentes, animais e tratamentos depois, pela área de Cuidados.</p>
            </>}
            {error && <p role="alert" className="alert alert-error text-sm">{error}</p>}
            <div className="mt-2 flex gap-2">
              {step > 1 && <Button type="button" variant="secondary" onClick={() => setStep((current) => current - 1)} ariaLabel="Voltar uma etapa"><ArrowLeft /> Voltar</Button>}
              <Button type="submit" disabled={!canContinue || loading} ariaLabel={step === 3 ? "Criar conta" : "Continuar"}>{loading ? "Criando conta..." : step === 3 ? "Criar conta" : "Continuar"} <ArrowRight /></Button>
            </div>
            {step === 3 && <button type="button" className="mt-3 w-full text-center text-sm text-base-content/65 underline" onClick={() => { setProfileName(""); void finish({ preventDefault: () => undefined } as FormEvent) }}>Pular por enquanto</button>}
          </form>
        </div> : <div className="login-card card border border-base-300 bg-base-100 text-center">
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-success/15 text-success"><Check aria-hidden="true" /></div>
          <h2 className="text-xl font-bold">Bem-vindo, {name}.</h2>
          <p className="mt-2 text-sm text-base-content/70">Seu espaço está pronto para receber sua primeira rotina.</p>
          <Button type="button" onClick={() => navigate("/cuidador/dashboard")} ariaLabel="Abrir meu espaço">Abrir meu espaço <ArrowRight /></Button>
        </div>}
        {step < 4 && <p className="auth-login">Já tem uma conta? <button type="button" aria-label="Ir para a tela de login" onClick={() => navigate("/login")}>Entrar agora</button></p>}
      </main>
    </div>
  )
}
