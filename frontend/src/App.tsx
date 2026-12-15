import { useEffect } from "react"
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom"
import {
  ActiveScreen,
  MedicationProvider,
  useMedication,
} from "./context/MedicationContext"
import CaregiverAgenda from "./pages/CaregiverAgenda"
import CaregiverDashboard from "./pages/CaregiverDashboard"
import CaregiverPatients from "./pages/CaregiverPatients"
import CaregiverSettings from "./pages/CaregiverSettings"
import LandingPage from "./pages/LandingPage"
import LoginPage from "./pages/LoginPage"
import PatientHistory from "./pages/PatientHistory"
import PatientHome from "./pages/PatientHome"
import PatientSettings from "./pages/PatientSettings"
import SignupPage from "./pages/SignupPage"
import ProfessionalDashboard from "./pages/ProfessionalDashboard"

function ScreenStateSync() {
  const { pathname } = useLocation()
  const { setActiveScreen } = useMedication()

  useEffect(() => {
    let screen: ActiveScreen = "landing"
    if (pathname === "/login") screen = "login"
    else if (pathname === "/cadastro") screen = "cadastro"
    else if (pathname.startsWith("/paciente")) screen = "paciente"
    else if (pathname.startsWith("/cuidador")) screen = "cuidador"
    setActiveScreen(screen)
  }, [pathname, setActiveScreen])

  return null
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { dataStatus, error, retry } = useMedication()
  if (dataStatus === "anonymous") return <Navigate to="/login" replace />
  if (dataStatus === "loading") return (
    <main className="auth-main flex items-center justify-center gap-3" role="status">
      <span className="loading loading-spinner loading-md" aria-hidden="true" />
      <span>Carregando dados...</span>
    </main>
  )
  if (dataStatus === "error") return (
    <main className="auth-main">
      <div role="alert" className="alert alert-error mb-4">{error}</div>
      <button className="btn btn-primary" onClick={retry}>Tentar novamente</button>
    </main>
  )
  return (
    <>
      {error && <div role="alert" className="alert alert-error rounded-none">{error}</div>}
      {children}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <MedicationProvider>
        <ScreenStateSync />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<SignupPage />} />
          <Route path="/cuidador/dashboard" element={<ProtectedRoute><CaregiverDashboard /></ProtectedRoute>} />
          <Route path="/cuidador/pacientes" element={<ProtectedRoute><CaregiverPatients /></ProtectedRoute>} />
          <Route path="/cuidador/agenda" element={<ProtectedRoute><CaregiverAgenda /></ProtectedRoute>} />
          <Route path="/cuidador/ajustes" element={<ProtectedRoute><CaregiverSettings /></ProtectedRoute>} />
          <Route path="/profissional" element={<ProtectedRoute><ProfessionalDashboard /></ProtectedRoute>} />
          <Route path="/paciente/home" element={<ProtectedRoute><PatientHome /></ProtectedRoute>} />
          <Route path="/paciente/historico" element={<ProtectedRoute><PatientHistory /></ProtectedRoute>} />
          <Route path="/paciente/ajustes" element={<ProtectedRoute><PatientSettings /></ProtectedRoute>} />
          <Route path="/cuidador/*" element={<ProtectedRoute><Navigate to="/cuidador/dashboard" replace /></ProtectedRoute>} />
          <Route path="/paciente/*" element={<ProtectedRoute><Navigate to="/paciente/home" replace /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MedicationProvider>
    </BrowserRouter>
  )
}
