import { CheckCircle2, Clock3 } from "lucide-react"
import { useState } from "react"
import { useMedication, type Medication } from "../context/MedicationContext"
import { getMedicationIcon } from "../utils/medicationIcons"
import { Button, Card, StatusBadge } from "./UI"

export default function MedicationCard({
  medication,
}: {
  medication: Medication
}) {
  const { confirmDose } = useMedication()
  const [saving, setSaving] = useState(false)
  const effectiveStatus = medication.status
  const MedicationIcon = getMedicationIcon(medication.name, medication.dosage)
  return (
    <Card
      accent={
        effectiveStatus === "confirmed"
            ? "success"
            : "brand"
      }
      className="medication-row med-card-colored"
      style={{
        background: medication.color.bg,
        borderColor: medication.color.dot,
        "--med-accent": medication.color.dot,
              "--med-bg": medication.color.bg,
      } as React.CSSProperties}
    >
      <div className="medication-time">
        <strong>{medication.time}</strong>
        <span>{medication.period}</span>
      </div>
      <div className="medication-body">
        <div className="medication-heading">
          <div
            className="medicine-image"
            style={{
              background: "rgba(255,255,255,.72)",
              borderColor: medication.color.dot,
              color: medication.color.ink,
            }}
          >
            <MedicationIcon aria-hidden="true" />
          </div>
          <div>
            <div className="medication-title-row">
              <h3>
                {medication.name} {medication.dosage}
              </h3>
              <span
                className="med-color-name"
                style={{ "--med-ink": medication.color.ink } as React.CSSProperties}
              >
                <span className="med-color-dot" style={{ background: medication.color.dot }} aria-hidden="true" />
                {medication.color.name}
              </span>
            </div>
            <p>{medication.instruction}</p>
          </div>
          {effectiveStatus === "confirmed" && (
            <StatusBadge status="success">
              <CheckCircle2 /> Confirmado
            </StatusBadge>
          )}
          {effectiveStatus === "next" && (
            <StatusBadge status="info">
              <Clock3 /> Próxima dose
            </StatusBadge>
          )}
          {effectiveStatus === "postponed" && (
            <StatusBadge status="warning">
              <Clock3 /> Dose adiada
            </StatusBadge>
          )}
        </div>
        {effectiveStatus !== "confirmed" && (
          <Button
            variant="primary"
            disabled={saving}
            onClick={async () => {
              if (saving) return
              setSaving(true)
              await confirmDose(medication.id)
              setSaving(false)
            }}
            ariaLabel={`Registrar manualmente ${medication.name}`}
          >
            {saving ? "Registrando..." : "Registrar manualmente"}
          </Button>
        )}
      </div>
    </Card>
  )
}
