import { CalendarDays, LayoutDashboard, Settings, Users } from "lucide-react"
import { NavLink } from "react-router-dom"

const items = [
  {
    to: "/cuidador/dashboard",
    label: "Visão Geral",
    icon: LayoutDashboard,
  },
  { to: "/cuidador/pacientes", label: "Meus Pacientes", icon: Users },
  { to: "/cuidador/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/cuidador/ajustes", label: "Ajustes", icon: Settings },
]

export default function CaregiverNavigation() {
  return (
    <nav
      className="dock dock-md caregiver-nav border-t border-base-300 bg-base-100"
      aria-label="Navegação do cuidador"
    >
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          to={to}
          className={({ isActive }) =>
            `[&_svg]:size-5 ${isActive ? "dock-active" : ""}`
          }
          key={label}
          aria-label={label}
        >
          <Icon aria-hidden="true" />
          <span className="dock-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
