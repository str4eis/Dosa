import { FormEvent, useEffect, useRef, useState } from "react"
import { Clock3, Pill, X } from "lucide-react"
import { useMedication } from "../context/MedicationContext"
import { MEDICATION_COLORS } from "../utils/medicationColors"
import { Button } from "./UI"

export default function MedicationModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { addMedication, error } = useMedication()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const savingRef = useRef(false)
  const [saving, setSaving] = useState(false)
  const [color, setColor] = useState(MEDICATION_COLORS[0].key)
  const selectedColor = MEDICATION_COLORS.find((item) => item.key === color) ?? MEDICATION_COLORS[0]

  useEffect(() => {
    savingRef.current = saving
  }, [saving])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
    if (open) {
      const id = window.setTimeout(() => nameRef.current?.focus(), 40)
      return () => window.clearTimeout(id)
    }
  }, [open])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    const data = new FormData(event.currentTarget)
    setSaving(true)
    const saved = await addMedication({
      name: String(data.get("name")),
      dosage: String(data.get("dosage")),
      time: String(data.get("time")),
      color,
    })
    setSaving(false)
    if (saved) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="medication-modal-title"
      onCancel={(event) => {
        if (savingRef.current) event.preventDefault()
      }}
      onClose={onClose}
      onMouseDown={(event) => {
        if (event.target === dialogRef.current && !saving) onClose()
      }}
    >
      <div className="modal-box max-w-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="icon-tile icon-tile-mint">
              <Pill />
            </span>
            <div>
              <h2 id="medication-modal-title" className="text-xl font-bold">
                Novo medicamento
              </h2>
              <p className="text-sm text-base-content/60">
                Cadastre a próxima dose em poucos segundos.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-circle btn-sm"
            disabled={saving}
            onClick={onClose}
            aria-label="Fechar cadastro de medicamento"
          >
            <X />
          </button>
        </div>

        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Nome do remédio</legend>
            <input
              ref={nameRef}
              className="input w-full"
              required
              name="name"
              placeholder="Ex: Losartana"
            />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Dosagem</legend>
            <input
              className="input w-full"
              required
              name="dosage"
              placeholder="Ex: 50mg"
            />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Horário</legend>
            <label className="input flex w-full items-center gap-2">
              <Clock3 className="size-4 opacity-60" aria-hidden="true" />
              <input
                className="grow"
                required
                type="time"
                name="time"
                defaultValue="08:00"
              />
            </label>
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">Cor do card</legend>
            <div
              className="grid grid-cols-4 gap-2 sm:grid-cols-8"
              role="radiogroup"
              aria-label="Cor do card do medicamento"
            >
              {MEDICATION_COLORS.map((option) => (
                <label
                  key={option.key}
                  title={option.name}
                  className={`color-swatch flex aspect-square cursor-pointer items-center justify-center rounded-full border-2 transition ${
                    color === option.key
                      ? "border-base-content ring-2 ring-primary ring-offset-1"
                      : "border-transparent hover:border-base-300"
                  }`}
                  style={{ background: option.bg }}
                >
                  <input
                    type="radio"
                    name="color"
                    value={option.key}
                    checked={color === option.key}
                    onChange={() => setColor(option.key)}
                    className="sr-only"
                    aria-label={option.name}
                  />
                  <span
                    className="size-3 rounded-full"
                    style={{ background: option.dot }}
                    aria-hidden="true"
                  />
                </label>
              ))}
            </div>
            <p className="label">
              Cor selecionada: <strong>{selectedColor.name}</strong>. O nome aparece
              escrito no card.
            </p>
          </fieldset>

          {error && (
            <div role="alert" className="alert alert-error text-sm">
              {error}
            </div>
          )}

          <div className="modal-action">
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
      </div>
    </dialog>
  )
}
