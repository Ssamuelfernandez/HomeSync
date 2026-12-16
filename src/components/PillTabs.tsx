import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

/** Pestañas en píldora que navegan entre pantallas hermanas (Agenda · Menú, Compra · Notas). */
export function PillTabs({ tabs }: { tabs: { to: string; label: string; Icon: LucideIcon }[] }) {
  return (
    <div className="flex w-full max-w-60 rounded-full bg-white p-1 shadow-soft">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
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
      ))}
    </div>
  )
}
