import { ArrowRight, Check, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      className={`logo ${inverse ? "text-white" : "text-brand"}`}
      aria-label="DOSA, página inicial"
    >
      <span className="logo-mark" aria-hidden="true">
        ✚
      </span>
      <span>DOSA</span>
    </Link>
  )
}

export function Button({
  children,
  to,
  onClick,
  variant = "primary",
  className = "",
  ariaLabel,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode
  to?: string
  onClick?: () => void
  variant?: "primary" | "secondary" | "danger" | "ghost"
  className?: string
  ariaLabel: string
  type?: "button" | "submit"
  disabled?: boolean
}) {
  const variantClass =
    variant === "secondary"
      ? "btn-outline btn-secondary"
      : variant === "danger"
        ? "btn-error"
        : variant === "ghost"
          ? "btn-ghost text-secondary"
          : "btn-primary"
  const styles = `btn ${variantClass} ${className}`
  if (to) {
    return (
      <Link to={to} className={styles} aria-label={ariaLabel}>
        {children}
      </Link>
    )
  }
  return (
    <button
      type={type}
      onClick={onClick}
      className={styles}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export function Card({
  children,
  className = "",
  accent,
  style,
}: {
  children: React.ReactNode
  className?: string
  accent?: "brand" | "success" | "danger" | "warning"
  style?: React.CSSProperties
}) {
  return (
    <section
      className={`card dosa-card bg-base-100 p-5 ${className}`}
      style={style}
    >
      {children}
    </section>
  )
}

export function StatusBadge({
  status,
  children,
}: {
  status: "success" | "warning" | "danger" | "info"
  children: React.ReactNode
}) {
  const toneClass = {
    success: "badge-success",
    warning: "badge-warning",
    danger: "badge-error",
    info: "badge-info",
  }[status]
  const textClass = {
    success: "text-success",
    warning: "text-base-content",
    danger: "text-error",
    info: "text-info",
  }[status]
  return (
    <span
      className={`badge badge-soft ${toneClass} ${textClass} gap-1 [&_svg]:size-3.5`}
    >
      {children}
    </span>
  )
}

export function IconTile({
  icon: Icon,
  tone = "blue",
}: {
  icon: LucideIcon
  tone?: "blue" | "mint" | "red"
}) {
  return (
    <span className={`icon-tile icon-tile-${tone}`} aria-hidden="true">
      <Icon />
    </span>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  centered = true,
}: {
  eyebrow?: string
  title: string
  description?: string
  centered?: boolean
}) {
  return (
    <div
      className={centered ? "section-heading text-center" : "section-heading"}
    >
      {eyebrow && (
        <span className="badge badge-outline badge-secondary gap-2 px-4 py-3 text-sm">
          {eyebrow}
        </span>
      )}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

export function ArrowCta({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ArrowRight aria-hidden="true" />
    </>
  )
}

export function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="check-item">
      <Check aria-hidden="true" />
      <span>{children}</span>
    </li>
  )
}
