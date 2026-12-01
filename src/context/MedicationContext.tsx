import { createContext, useContext, useEffect, useMemo, useState } from "react"

export type FontScale = "normal" | "large" | "xlarge"
export type MedicationStatus = "confirmed" | "next" | "low" | "postponed"
export type UserRole = "paciente" | "cuidador" | null
export type ActiveScreen = "landing" | "login" | "cadastro" | "paciente" | "cuidador"

export interface Patient {
  id: number
  name: string
  initials: string
  age: number
  relationship: string
  adherence: number
  active: boolean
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
  confirmedAt?: string
  lowStock?: boolean
  scheduledDate?: string
}

export interface DoseHistory {
  id: number
  medicationId: number
  patientId: number
  medicationName: string
  dosage: string
  scheduledTime: string
  takenAt?: string
  status: "taken" | "pending" | "late"
  dateLabel: string
  scheduledDate?: string
}

export interface NewMedication {
  name: string
  dosage: string
  time: string
}

interface PostponedDose {
  time: string
  scheduledDate: string
}

interface StoredList<T> {
  items: T[]
  valid: boolean
}

interface MedicationContextValue {
  patients: Patient[]
  medications: Medication[]
  history: DoseHistory[]
  activePatient: Patient
  activePatientId: number
  adherence: number
  fontScale: FontScale
  voiceAlerts: boolean
  highContrast: boolean
  alarmVolume: "medium" | "high"
  userRole: UserRole
  activeScreen: ActiveScreen
  setActivePatientId: (id: number) => void
  confirmDose: (medicationId: number) => boolean
  postponeDose: (medicationId: number) => PostponedDose | null
  addMedication: (medication: NewMedication) => void
  setFontScale: (scale: FontScale) => void
  setVoiceAlerts: (enabled: boolean) => void
  setHighContrast: (enabled: boolean) => void
  setAlarmVolume: (volume: "medium" | "high") => void
  setUserRole: (role: UserRole) => void
  setActiveScreen: (screen: ActiveScreen) => void
}

const MedicationContext = createContext<MedicationContextValue | undefined>(
  undefined,
)

const initialPatients: Patient[] = [
  {
    id: 1,
    name: "Antônio Silva",
    initials: "AS",
    age: 82,
    relationship: "Pai",
    adherence: 96,
    active: true,
  },
  {
    id: 2,
    name: "Dona Helena Souza",
    initials: "HS",
    age: 76,
    relationship: "Mãe",
    adherence: 88,
    active: true,
  },
]

const initialMedications: Medication[] = [
  {
    id: 1,
    patientId: 1,
    name: "Losartana Potássica",
    dosage: "50mg",
    time: "08:00",
    period: "Manhã",
    instruction: "Tomar logo após o café da manhã",
    status: "next",
  },
  {
    id: 2,
    patientId: 1,
    name: "Omeprazol",
    dosage: "20mg",
    time: "14:00",
    period: "Tarde",
    instruction: "Tomar 30 min antes do almoço",
    status: "next",
  },
  {
    id: 3,
    patientId: 1,
    name: "Sinvastatina",
    dosage: "20mg",
    time: "20:00",
    period: "Noite",
    instruction: "Tomar após o jantar",
    status: "low",
  },
  {
    id: 4,
    patientId: 2,
    name: "Metformina",
    dosage: "500mg",
    time: "08:30",
    period: "Manhã",
    instruction: "Tomar junto ao café da manhã",
    status: "confirmed",
    confirmedAt: "08:34",
  },
]

const initialHistory: DoseHistory[] = [
  {
    id: 1,
    medicationId: 1,
    patientId: 1,
    medicationName: "Losartana Potássica",
    dosage: "50mg",
    scheduledTime: "08:00",
    status: "pending",
    dateLabel: "Hoje",
  },
  {
    id: 2,
    medicationId: 2,
    patientId: 1,
    medicationName: "Omeprazol",
    dosage: "20mg",
    scheduledTime: "14:00",
    status: "pending",
    dateLabel: "Hoje",
  },
  {
    id: 3,
    medicationId: 3,
    patientId: 1,
    medicationName: "Sinvastatina",
    dosage: "20mg",
    scheduledTime: "20:00",
    status: "pending",
    dateLabel: "Hoje",
  },
]

function readStorage(key: string) {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    console.error(`Não foi possível ler ${key} do armazenamento local.`, error)
    return null
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    return true
  } catch (error) {
    console.error(
      `Não foi possível salvar ${key} no armazenamento local.`,
      error,
    )
    return false
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isMedication(value: unknown): value is Medication {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.patientId === "number" &&
    typeof value.name === "string" &&
    typeof value.dosage === "string" &&
    typeof value.time === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value.time) &&
    typeof value.period === "string" &&
    typeof value.instruction === "string" &&
    (value.status === "confirmed" ||
      value.status === "next" ||
      value.status === "low" ||
      value.status === "postponed") &&
    (value.confirmedAt === undefined ||
      typeof value.confirmedAt === "string") &&
    (value.lowStock === undefined || typeof value.lowStock === "boolean") &&
    (value.scheduledDate === undefined ||
      (typeof value.scheduledDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value.scheduledDate)))
  )
}

function isDoseHistory(value: unknown): value is DoseHistory {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.medicationId === "number" &&
    typeof value.patientId === "number" &&
    typeof value.medicationName === "string" &&
    typeof value.dosage === "string" &&
    typeof value.scheduledTime === "string" &&
    (value.takenAt === undefined || typeof value.takenAt === "string") &&
    (value.status === "taken" ||
      value.status === "pending" ||
      value.status === "late") &&
    typeof value.dateLabel === "string" &&
    (value.scheduledDate === undefined ||
      (typeof value.scheduledDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value.scheduledDate)))
  )
}

function readStoredList<T>(
  key: string,
  fallback: T[],
  isItem: (value: unknown) => value is T,
): StoredList<T> {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return { items: fallback, valid: true }
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed) || !parsed.every(isItem)) {
      throw new Error("Formato de dados inválido")
    }
    return { items: parsed, valid: true }
  } catch (error) {
    console.error(
      `Não foi possível carregar ${key}; usando dados de demonstração.`,
      error,
    )
    return { items: fallback, valid: false }
  }
}

function getPeriod(time: string) {
  const hour = Number(time.split(":")[0])
  return hour < 12 ? "Manhã" : hour < 18 ? "Tarde" : "Noite"
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

export function isDueByToday(scheduledDate?: string) {
  return !scheduledDate || scheduledDate <= dateKey(new Date())
}

export function MedicationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [storedMedications] = useState(() =>
    readStoredList("dosa-medications", initialMedications, isMedication),
  )
  const [storedHistory] = useState(() =>
    readStoredList("dosa-history", initialHistory, isDoseHistory),
  )
  const [medications, setMedications] = useState(storedMedications.items)
  const [history, setHistory] = useState(storedHistory.items)
  const canPersistDoses = storedMedications.valid && storedHistory.valid
  const [doseStorageError, setDoseStorageError] = useState(false)
  const [activePatientId, setActivePatientId] = useState(1)
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const value = readStorage("dosa-font-scale")
    return value === "large" || value === "xlarge" ? value : "normal"
  })
  const [voiceAlerts, setVoiceAlerts] = useState(true)
  const [highContrast, setHighContrast] = useState(
    () => readStorage("dosa-high-contrast") === "true",
  )
  const [alarmVolume, setAlarmVolume] = useState<"medium" | "high">("high")
  const [userRole, setUserRoleState] = useState<UserRole>(() => {
    const value = readStorage("dosa-user-role")
    return value === "paciente" || value === "cuidador" ? value : null
  })
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>("landing")

  const activePatient =
    initialPatients.find((patient) => patient.id === activePatientId) ??
    initialPatients[0]
  const activeMedications = medications.filter(
    (medication) => medication.patientId === activePatientId,
  )
  const confirmedCount = activeMedications.filter(
    (medication) => medication.status === "confirmed",
  ).length
  const adherence = confirmedCount
    ? Math.min(100, activePatient.adherence + confirmedCount * 2)
    : activePatient.adherence

  useEffect(() => {
    if (!canPersistDoses) return
    const medicationsSaved = writeStorage(
      "dosa-medications",
      JSON.stringify(medications),
    )
    const historySaved = writeStorage("dosa-history", JSON.stringify(history))
    setDoseStorageError(!medicationsSaved || !historySaved)
  }, [medications, history, canPersistDoses])

  useEffect(() => {
    writeStorage("dosa-font-scale", fontScale)
    writeStorage("dosa-high-contrast", String(highContrast))
    document.documentElement.dataset.fontScale = fontScale
    document.documentElement.classList.toggle("high-contrast", highContrast)
  }, [fontScale, highContrast])

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role)
    writeStorage("dosa-user-role", role)
  }

  const confirmDose = (medicationId: number) => {
    const medication = medications.find(
      (item) => item.id === medicationId && item.patientId === activePatientId,
    )
    if (!medication || medication.status === "confirmed") {
      console.error(
        "Não foi possível confirmar a dose: medicamento indisponível.",
      )
      return false
    }

    const takenAt = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })
    setMedications((current) =>
      current.map((item) =>
        item.id === medicationId
          ? {
              ...item,
              status: "confirmed",
              confirmedAt: takenAt,
              lowStock: item.lowStock || item.status === "low",
            }
          : item,
      ),
    )
    setHistory((current) => [
      {
        id: Date.now(),
        medicationId,
        patientId: medication.patientId,
        medicationName: medication.name,
        dosage: medication.dosage,
        scheduledTime: medication.time,
        takenAt,
        status: "taken",
        dateLabel: "Hoje",
        scheduledDate: medication.scheduledDate,
      },
      ...current.filter((item) => item.medicationId !== medicationId),
    ])

    if (voiceAlerts && "speechSynthesis" in window) {
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance(
          `Dose de ${medication.name} confirmada. Muito bem, ${activePatient.name}.`,
        ),
      )
    }
    return true
  }

  const postponeDose = (medicationId: number) => {
    const medication = medications.find(
      (item) => item.id === medicationId && item.patientId === activePatientId,
    )
    if (!medication || medication.status === "confirmed") {
      console.error("Não foi possível adiar a dose: medicamento indisponível.")
      return null
    }

    const [hour, minute] = medication.time.split(":").map(Number)
    const [year, month, day] = (medication.scheduledDate ?? dateKey(new Date()))
      .split("-")
      .map(Number)
    const postponedDate = new Date(year, month - 1, day, hour, minute + 15)
    const time = `${String(postponedDate.getHours()).padStart(2, "0")}:${String(postponedDate.getMinutes()).padStart(2, "0")}`
    const scheduledDate = dateKey(postponedDate)
    setMedications((current) =>
      current.map((item) =>
        item.id === medicationId
          ? {
              ...item,
              time,
              period: getPeriod(time),
              status: "postponed",
              lowStock: item.lowStock || item.status === "low",
              scheduledDate,
            }
          : item,
      ),
    )
    setHistory((current) =>
      current.map((item) =>
        item.medicationId === medicationId &&
        item.patientId === medication.patientId &&
        item.status !== "taken"
          ? {
              ...item,
              scheduledTime: time,
              scheduledDate,
              dateLabel:
                scheduledDate === dateKey(new Date())
                  ? "Hoje"
                  : postponedDate.toLocaleDateString("pt-BR"),
              status: "pending",
            }
          : item,
      ),
    )
    return { time, scheduledDate }
  }

  const addMedication = ({ name, dosage, time }: NewMedication) => {
    const period = getPeriod(time)
    const id = Date.now()
    setMedications((current) => [
      ...current,
      {
        id,
        patientId: activePatientId,
        name,
        dosage,
        time,
        period,
        instruction: "Seguir orientação médica",
        status: "next",
      },
    ])
    setHistory((current) => [
      ...current,
      {
        id: id + 1,
        medicationId: id,
        patientId: activePatientId,
        medicationName: name,
        dosage,
        scheduledTime: time,
        status: "pending",
        dateLabel: "Hoje",
      },
    ])
  }

  const value = useMemo(
    () => ({
      patients: initialPatients,
      medications,
      history,
      activePatient,
      activePatientId,
      adherence,
      fontScale,
      voiceAlerts,
      highContrast,
      alarmVolume,
      userRole,
      activeScreen,
      setActivePatientId,
      confirmDose,
      postponeDose,
      addMedication,
      setFontScale,
      setVoiceAlerts,
      setHighContrast,
      setAlarmVolume,
      setUserRole,
      setActiveScreen,
    }),
    [
      medications,
      history,
      activePatient,
      activePatientId,
      adherence,
      fontScale,
      voiceAlerts,
      highContrast,
      alarmVolume,
      userRole,
      activeScreen,
    ],
  )

  return (
    <MedicationContext.Provider value={value}>
      {!canPersistDoses && (
        <div role="alert">
          Não foi possível carregar os dados salvos. Os dados de demonstração
          estão sendo exibidos e as alterações nas doses não serão salvas.
        </div>
      )}
      {canPersistDoses && doseStorageError && (
        <div role="alert">
          Não foi possível salvar todas as alterações nas doses. Elas podem ser
          perdidas ao sair da página.
        </div>
      )}
      {children}
    </MedicationContext.Provider>
  )
}

export function useMedication() {
  const context = useContext(MedicationContext)
  if (!context) {
    throw new Error(
      "useMedication deve ser usado dentro de MedicationProvider.",
    )
  }
  return context
}
