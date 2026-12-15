export interface MedicationColor {
  key: string
  name: string
  bg: string
  ink: string
  dot: string
}

/**
 * 16 tons pastel com nomes escritos. A cor sempre aparece acompanhada do
 * nome ("Azul", "Laranja"...), então quem tem daltonismo não depende do matiz.
 * Os pares claro/escuro foram escolhidos para manter contraste de texto.
 */
export const MEDICATION_COLORS: MedicationColor[] = [
  { key: "azul", name: "Azul", bg: "#DCEBFF", ink: "#123E6B", dot: "#2F6FB3" },
  { key: "laranja", name: "Laranja", bg: "#FFE3CC", ink: "#6B3A12", dot: "#C46A1B" },
  { key: "verde", name: "Verde", bg: "#DDF3E4", ink: "#14532D", dot: "#2E7D4F" },
  { key: "amarelo", name: "Amarelo", bg: "#FFF3C4", ink: "#5A4300", dot: "#B08900" },
  { key: "roxo", name: "Roxo", bg: "#EADDFF", ink: "#3B1E66", dot: "#7A4FB3" },
  { key: "rosa", name: "Rosa", bg: "#FFE0EC", ink: "#6B1F3A", dot: "#B34F79" },
  { key: "vermelho", name: "Vermelho", bg: "#FFE0E0", ink: "#7A1F1F", dot: "#C0392B" },
  { key: "turquesa", name: "Turquesa", bg: "#D7F5F2", ink: "#0B4F4A", dot: "#0F766E" },
  { key: "lima", name: "Lima", bg: "#EAF7C9", ink: "#3F5A00", dot: "#6B8E00" },
  { key: "marrom", name: "Marrom", bg: "#EFE3D8", ink: "#4E3421", dot: "#8A5A35" },
  { key: "bege", name: "Bege", bg: "#F5EFE2", ink: "#5F5138", dot: "#A38A5E" },
  { key: "cinza", name: "Cinza", bg: "#E8EAED", ink: "#374151", dot: "#6B7280" },
  { key: "azul-escuro", name: "Azul-escuro", bg: "#D6E4F0", ink: "#123A57", dot: "#1E4E79" },
  { key: "verde-agua", name: "Verde-água", bg: "#D9F2E6", ink: "#0B4F3E", dot: "#0F6B5A" },
  { key: "coral", name: "Coral", bg: "#FFE1D6", ink: "#7A2E18", dot: "#B84A2B" },
  { key: "lavanda", name: "Lavanda", bg: "#E8E3FF", ink: "#3B2E6B", dot: "#5B4B9E" },
]

export function medicationColor(id: number): MedicationColor {
  const safe = Number.isFinite(id) ? Math.abs(Math.trunc(id)) : 1
  return MEDICATION_COLORS[(safe - 1) % MEDICATION_COLORS.length]
}

export function medicationColorByKey(key?: string | null): MedicationColor | null {
  if (!key) return null
  return MEDICATION_COLORS.find((color) => color.key === key) ?? null
}
