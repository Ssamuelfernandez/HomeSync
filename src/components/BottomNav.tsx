import { CalendarDays, CheckSquare, Home, ShoppingBasket, Users } from 'lucide-react'
import { NavLink } from 'react-router'

const items = [
  { to: '/', label: 'Hoy', Icon: Home, end: true },
  { to: '/tareas', label: 'Tareas', Icon: CheckSquare },
  { to: '/calendario', label: 'Calendario', Icon: CalendarDays },
  { to: '/listas', label: 'Listas', Icon: ShoppingBasket },
  { to: '/hogar', label: 'Hogar', Icon: Users },
]

export function BottomNav() {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-20 pb-safe">
      <div className="pointer-events-auto mx-auto flex w-[calc(100%-2rem)] max-w-md items-center justify-between rounded-full bg-white p-1.5 shadow-float">
        {items.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              `flex h-12 items-center justify-center gap-2 rounded-full transition-all ${
                isActive ? 'bg-ink px-4 text-white' : 'w-12 text-ink/70'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={21} strokeWidth={1.8} />
                {isActive && <span className="text-[14px] font-medium">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
