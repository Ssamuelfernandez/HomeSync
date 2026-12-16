import { CalendarDays, UtensilsCrossed } from 'lucide-react'
import { NavLink } from 'react-router'

/** Pestañas de la sección Calendario: la agenda y el menú semanal. */
export function CalendarTabs() {
  const tab = (to: string, label: string, Icon: typeof CalendarDays) => (
    <NavLink
      to={to}
      end
      replace
      className={({ isActive }) =>
        `flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full text-[14px] font-medium transition-colors ${
          isActive ? 'bg-sage text-white' : 'text-muted'
        }`
      }
    >
      <Icon size={15} strokeWidth={2} />
      {label}
    </NavLink>
  )
  return (
    <div className="flex w-full max-w-60 rounded-full bg-white p-1 shadow-soft">
      {tab('/calendario', 'Agenda', CalendarDays)}
      {tab('/calendario/menu', 'Menú', UtensilsCrossed)}
    </div>
  )
}
