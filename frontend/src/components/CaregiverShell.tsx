import { ChevronDown, Plus } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button, Logo } from "./UI"
import CaregiverNavigation from "./CaregiverNavigation"
import MedicationModal from "./MedicationModal"
import { useMedication } from "../context/MedicationContext"

export default function CaregiverShell({
  children,
}: {
  children: React.ReactNode
}) {
  const { patients, activePatient, activePatientId, setActivePatientId } =
    useMedication()
  const [modalOpen, setModalOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="caregiver-page">
      <header className="caregiver-header">
        <div className="caregiver-header-top">
          <div>
            <Logo />
            <small>Cuidador Pro</small>
          </div>
          <Button
            onClick={() => setModalOpen(true)}
            disabled={!activePatient}
            ariaLabel="Adicionar novo medicamento"
          >
            <Plus /> Medicamento
          </Button>
        </div>
        <div className="patient-selector">
          <div className="avatar avatar-placeholder">
            <div className="w-11 rounded-full bg-secondary text-secondary-content">
              <span className="text-sm font-bold">{activePatient?.initials ?? "TP"}</span>
            </div>
          </div>
          <label>
            {activePatient ? "Paciente ativo" : "Visão geral"}
            <select
              className="select select-ghost font-bold"
              value={activePatientId ?? ""}
              onChange={(event) =>
                setActivePatientId(event.target.value ? Number(event.target.value) : null)
              }
              aria-label="Selecionar paciente ativo"
            >
              {!patients.length && <option value="">Nenhum paciente cadastrado</option>}
              {patients.length > 0 && <option value="">Todos os pacientes</option>}
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </label>
          <ChevronDown aria-hidden="true" />
          <Button
            variant="ghost"
            onClick={() => navigate("/cuidador/pacientes")}
            ariaLabel="Adicionar novo paciente"
          >
            <Plus /> Novo
          </Button>
        </div>
      </header>
      {children}
      <CaregiverNavigation />
      <MedicationModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
