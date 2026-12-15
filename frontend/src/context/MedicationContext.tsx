import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { api, clearSession, getToken, saveSession, type AuthMe, type AuthResponse, type AuthUser } from "../services/api"
import { medicationColor, medicationColorByKey, type MedicationColor } from "../utils/medicationColors"

export type FontScale = "normal" | "large" | "xlarge"
export type MedicationStatus = "confirmed" | "next" | "postponed"
export type UserRole = "paciente" | "cuidador" | null
export type ActiveScreen = "landing" | "login" | "cadastro" | "paciente" | "cuidador"

export interface Patient {
  id: number
  name: string
  initials: string
  age: number | null
  accessCode: string | null
  adherence: number | null
}

export interface PatientAccess {
  code: string
  pin: string
  access_uri?: string
}

export interface PatientCreation {
  patient: PatientData
  access: PatientAccess
}

export interface Medication {
  id: number
  patientId: number
  name: string
  dosage: string
  time: string
  period: string
  instruction: string
  status: MedicationStatus
  color: MedicationColor
}

export interface DoseHistory {
  id: number
  medicationId: number
  patientId: number
  medicationName: string
  dosage: string
  scheduledTime: string
  status: "taken" | "pending"
  color: MedicationColor
}

export interface NewMedication {
  name: string
  dosage: string
  time: string
  color: string
}

interface ApiPatient {
  id: number
  name: string
  age?: number | null
  access_code?: string | null
}

type PatientData = Omit<ApiPatient, "age" | "access_code"> & { age: number | null; accessCode: string | null }

interface ApiMedication {
  id: number
  patient_id: number | null
  name: string
  dosage: string
  schedule_time: string | null
  schedule_times?: string[] | null
  instructions: string | null
  color?: string | null
  status: "pending" | "confirmed" | "delayed"
}

type DataStatus = "anonymous" | "loading" | "ready" | "error"

interface MedicationContextValue {
  patients: Patient[]
  medications: Medication[]
  history: DoseHistory[]
  activePatient: Patient | null
  activePatientId: number | null
  adherence: number | null
  dataStatus: DataStatus
  error: string | null
  user: AuthUser | null
  retry: () => void
  authenticate: (session: AuthResponse, role: Exclude<UserRole, null>) => void
  logout: () => Promise<boolean>
  setActivePatientId: (id: number | null) => void
  confirmDose: (medicationId: number) => Promise<boolean>
  postponeDose: (medicationId: number) => Promise<{ time: string } | null>
  addMedication: (medication: NewMedication) => Promise<boolean>
  addPatient: (patient: { name: string; age?: number }) => Promise<PatientCreation | null>
  generatePatientAccess: (patientId: number) => Promise<PatientAccess | null>
  fontScale: FontScale
  voiceAlerts: boolean
  highContrast: boolean
  alarmVolume: "medium" | "high"
  userRole: UserRole
  activeScreen: ActiveScreen
  setFontScale: (scale: FontScale) => void
  setVoiceAlerts: (enabled: boolean) => void
  setHighContrast: (enabled: boolean) => void
  setAlarmVolume: (volume: "medium" | "high") => void
  setUserRole: (role: UserRole) => void
  setActiveScreen: (screen: ActiveScreen) => void
}

const MedicationContext = createContext<MedicationContextValue | undefined>(undefined)

function readStorage(key: string) {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    console.error(`Não foi possível ler ${key}.`, error)
    return null
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch (error) {
    console.error(`Não foi possível salvar ${key}.`, error)
  }
}

export function mapMedication(item: ApiMedication): Medication {
  const scheduleTime = item.schedule_time ?? item.schedule_times?.[0]
  if (
    typeof item.id !== "number" || (typeof item.patient_id !== "number" && item.patient_id !== null) ||
    typeof item.name !== "string" || typeof item.dosage !== "string" ||
    typeof scheduleTime !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduleTime) ||
    !(item.instructions === null || typeof item.instructions === "string") ||
    !(item.color === undefined || item.color === null || typeof item.color === "string") ||
    !["pending", "confirmed", "delayed"].includes(item.status)
  ) throw new Error("Dados de medicamento inválidos recebidos da API.")
  const hour = Number(scheduleTime.slice(0, 2))
  return {
    id: item.id,
    patientId: item.patient_id ?? -1,
    name: item.name,
    dosage: item.dosage,
    time: scheduleTime,
    period: hour < 12 ? "Manhã" : hour < 18 ? "Tarde" : "Noite",
    instruction: item.instructions || "Sem instruções cadastradas.",
    status: item.status === "confirmed" ? "confirmed" : item.status === "delayed" ? "postponed" : "next",
    color: medicationColorByKey(item.color) ?? medicationColor(item.id),
  }
}

export function mapPatient(item: ApiPatient): PatientData {
  if (!item || typeof item.id !== "number" || typeof item.name !== "string" ||
    (item.age != null && typeof item.age !== "number") ||
    !(item.access_code === undefined || item.access_code === null || typeof item.access_code === "string")) {
    throw new Error("Dados de paciente inválidos recebidos da API.")
  }
  return { id: item.id, name: item.name, age: item.age ?? null, accessCode: item.access_code ?? null }
}

function message(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação."
}

export function MedicationProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState(getToken)
  const [dataStatus, setDataStatus] = useState<DataStatus>(token ? "loading" : "anonymous")
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [rawPatients, setRawPatients] = useState<PatientData[]>([])
  const [medications, setMedications] = useState<Medication[]>([])
  const [activePatientId, setActivePatientId] = useState<number | null>(null)
  const [revision, setRevision] = useState(0)
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const value = readStorage("dosa-font-scale")
    return value === "large" || value === "xlarge" ? value : "normal"
  })
  const [voiceAlerts, setVoiceAlerts] = useState(true)
  const [highContrast, setHighContrast] = useState(() => readStorage("dosa-high-contrast") === "true")
  const [alarmVolume, setAlarmVolume] = useState<"medium" | "high">("high")
  const [userRole, setUserRoleState] = useState<UserRole>(() => {
    const value = readStorage("dosa-user-role")
    return value === "paciente" || value === "cuidador" ? value : null
  })
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>("landing")

  const reset = useCallback(() => {
    setToken(null)
    setUser(null)
    setRawPatients([])
    setMedications([])
    setActivePatientId(null)
    setError(null)
    setDataStatus("anonymous")
  }, [])

  useEffect(() => {
    const expired = () => reset()
    const onStorage = (event: StorageEvent) => {
      if (event.key === "dosa-token" && event.newValue !== token) {
        reset()
        if (event.newValue) {
          setDataStatus("loading")
          setToken(event.newValue)
        }
      }
    }
    window.addEventListener("dosa:session-expired", expired)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener("dosa:session-expired", expired)
      window.removeEventListener("storage", onStorage)
    }
  }, [reset, token])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setDataStatus("loading")
    setError(null)
    const load = async () => {
      try {
        const auth = await api<AuthMe>("/user")
        const authenticatedUser = auth.user
        if (auth.patient || auth.profile) {
          setUserRoleState("paciente")
          writeStorage("dosa-user-role", "paciente")
        } else {
          setUserRoleState((current) => current === "paciente" ? "cuidador" : current)
          writeStorage("dosa-user-role", "cuidador")
        }
        const [patientData, medicationData] = await Promise.all([
          api<ApiPatient[]>("/patients"),
          api<ApiMedication[]>("/medications"),
        ])
        if (!Array.isArray(patientData) || !Array.isArray(medicationData)) {
          throw new Error("Dados inválidos recebidos da API.")
        }
        const profilePatient = auth.profile ? [{ id: auth.profile.id, name: auth.profile.name, age: auth.profile.age ?? null, access_code: null }] : []
        const mappedPatients = (auth.profile ? profilePatient : patientData).map(mapPatient)
        const mapped = medicationData.map(mapMedication)
        if (cancelled || getToken() !== token) return
        setUser(authenticatedUser)
        setRawPatients(mappedPatients)
        setMedications(mapped)
        setActivePatientId((current) => {
          if (auth.patient || auth.profile) {
            return mappedPatients.some((patient) => patient.id === current)
              ? current
              : mappedPatients[0]?.id ?? null
          }
          return current !== null && mappedPatients.some((patient) => patient.id === current)
            ? current
            : null
        })
        setDataStatus("ready")
      } catch (loadError) {
        if (cancelled || getToken() !== token) return
        setError(message(loadError))
        setDataStatus("error")
      }
    }
    void load()
    return () => { cancelled = true }
  }, [token, revision])

  useEffect(() => {
    writeStorage("dosa-font-scale", fontScale)
    writeStorage("dosa-high-contrast", String(highContrast))
    document.documentElement.dataset.fontScale = fontScale
    document.documentElement.classList.toggle("high-contrast", highContrast)
  }, [fontScale, highContrast])

  const patients = useMemo(() => rawPatients.map((patient) => {
    const doses = medications.filter((medication) => medication.patientId === patient.id)
    return {
      ...patient,
      initials: patient.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
      adherence: doses.length ? Math.round(doses.filter((dose) => dose.status === "confirmed").length * 100 / doses.length) : null,
    }
  }), [rawPatients, medications])
  const activePatient = patients.find((patient) => patient.id === activePatientId) ?? null
  const history: DoseHistory[] = medications.map((medication) => ({
    id: medication.id,
    medicationId: medication.id,
    patientId: medication.patientId,
    medicationName: medication.name,
    dosage: medication.dosage,
    scheduledTime: medication.time,
    status: medication.status === "confirmed" ? "taken" : "pending",
    color: medication.color,
  }))

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role)
    writeStorage("dosa-user-role", role)
  }
  const authenticate = (session: AuthResponse, role: Exclude<UserRole, null>) => {
    saveSession(session)
    setUserRole(role)
    setError(null)
    setDataStatus("loading")
    setToken(session.token)
    setRevision((value) => value + 1)
  }
  const retry = () => setRevision((value) => value + 1)
  const logout = async () => {
    try {
      await api("/logout", { method: "POST" })
      if (getToken() !== token) return false
      clearSession()
      reset()
      return true
    } catch (logoutError) {
      if (getToken() === token) setError(message(logoutError))
      return false
    }
  }
  const addPatient = async (patient: { name: string; age?: number }) => {
    try {
      setError(null)
      const created = await api<ApiPatient & { access: PatientAccess }>("/patients", {
        method: "POST", body: patient,
      })
      if (getToken() !== token) return null
      const mapped = mapPatient(created)
      setRawPatients((current) => [...current, mapped])
      setActivePatientId(mapped.id)
      return { patient: mapped, access: created.access }
    } catch (operationError) {
      if (getToken() === token) setError(message(operationError))
      return null
    }
  }
  const generatePatientAccess = async (patientId: number) => {
    try {
      setError(null)
      const access = await api<PatientAccess>(`/patients/${patientId}/access`, { method: "POST" })
      if (getToken() !== token) return null
      setRawPatients((current) => current.map((patient) =>
        patient.id === patientId ? { ...patient, accessCode: access.code } : patient,
      ))
      return access
    } catch (operationError) {
      if (getToken() === token) setError(message(operationError))
      return null
    }
  }
  const addMedication = async ({ name, dosage, time, color }: NewMedication) => {
    if (activePatientId === null) {
      setError("Selecione ou cadastre um paciente antes de adicionar um medicamento.")
      return false
    }
    try {
      setError(null)
      const created = await api<ApiMedication>("/medications", {
        method: "POST", body: { patient_id: activePatientId, name, dosage, schedule_time: time, color },
      })
      if (getToken() !== token) return false
      setMedications((current) => [...current, mapMedication(created)])
      return true
    } catch (operationError) {
      if (getToken() === token) setError(message(operationError))
      return false
    }
  }
  const updateDose = async (medicationId: number, action: "confirm" | "postpone") => {
    try {
      setError(null)
      const updated = mapMedication(await api<ApiMedication>(`/medications/${medicationId}/${action}`, { method: "PATCH" }))
      if (getToken() !== token) return null
      setMedications((current) => current.map((item) => item.id === medicationId ? updated : item))
      return updated
    } catch (operationError) {
      if (getToken() === token) setError(message(operationError))
      return null
    }
  }
  const confirmDose = async (medicationId: number) => {
    const updated = await updateDose(medicationId, "confirm")
    if (!updated) return false
    const patient = patients.find((item) => item.id === updated.patientId)
    if (voiceAlerts && patient && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(`Dose de ${updated.name} confirmada. Muito bem, ${patient.name}.`))
      } catch (speechError) {
        console.error("Não foi possível reproduzir o aviso de voz.", speechError)
      }
    }
    return true
  }
  const postponeDose = async (medicationId: number) => {
    const updated = await updateDose(medicationId, "postpone")
    return updated ? { time: updated.time } : null
  }

  return (
    <MedicationContext.Provider value={{
      patients, medications, history, activePatient, activePatientId,
      adherence: activePatient?.adherence ?? null,
      dataStatus, error, user, retry, authenticate, logout, setActivePatientId,
      confirmDose, postponeDose, addMedication, addPatient, generatePatientAccess,
      fontScale, voiceAlerts, highContrast, alarmVolume, userRole, activeScreen,
      setFontScale, setVoiceAlerts, setHighContrast, setAlarmVolume, setUserRole, setActiveScreen,
    }}>
      {children}
    </MedicationContext.Provider>
  )
}

export function useMedication() {
  const context = useContext(MedicationContext)
  if (!context) throw new Error("useMedication deve ser usado dentro de MedicationProvider.")
  return context
}
