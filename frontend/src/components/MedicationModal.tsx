import { FormEvent, useEffect, useRef, useState } from "react"
import { Clock3, Pill, X } from "lucide-react"
import { useMedication } from "../context/MedicationContext"
import { Button } from "./UI"

export default function MedicationModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { addMedication, error } = useMedication()
  const nameRef = useRef<HTMLInputElement>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    nameRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [open, onClose, saving])

  if (!open) return null

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    const data = new FormData(event.currentTarget)
    setSaving(true)
    const saved = await addMedication({
      name: String(data.get("name")),
      dosage: String(data.get("dosage")),
      time: String(data.get("time")),
    })
    setSaving(false)
    if (saved) onClose()
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={() => { if (!saving) onClose() }}>
      <section
        className="medication-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="medication-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="icon-tile icon-tile-mint">
              <Pill />
            </span>
            <div>
              <h2 id="medication-modal-title">Novo medicamento</h2>
              <p>Cadastre a próxima dose em poucos segundos.</p>
            </div>
          </div>
          <button disabled={saving} onClick={onClose} aria-label="Fechar cadastro de medicamento">
            <X />
          </button>
        </div>
        <form onSubmit={submit}>
          <label>
            Nome do remédio
            <input
              ref={nameRef}
              required
              name="name"
              placeholder="Ex: Losartana"
            />
          </label>
          <label>
            Dosagem
            <input required name="dosage" placeholder="Ex: 50mg" />
          </label>
          <label>
            Horário
            <span className="input-with-icon">
              <Clock3 />
              <input required type="time" name="time" defaultValue="08:00" />
            </span>
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="modal-actions">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={saving}
              ariaLabel="Cancelar cadastro de medicamento"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} ariaLabel="Salvar novo medicamento">
              {saving ? "Salvando..." : "Salvar medicamento"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}
