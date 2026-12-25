import { CalendarDays, House, Plus, ShoppingBasket, SquareCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { useEditors } from '../state/editors'

/** `under` son las rutas que pertenecen a la sección. Hogar se abre desde Hoy. */
const ITEMS = [
  { to: '/', label: 'Hoy', Icon: House, under: ['/hogar'] },
  { to: '/calendario', label: 'Agenda', Icon: CalendarDays, under: ['/calendario'] },
  { to: '/tareas', label: 'Tareas', Icon: SquareCheck, under: ['/tareas'] },
  { to: '/listas', label: 'Listas', Icon: ShoppingBasket, under: ['/listas'] },
]

/** Barra inferior: las cuatro secciones, siempre con su nombre, y el botón de añadir. */
export function BottomNav() {
  const { pathname } = useLocation()
  const { open } = useEditors()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-ivory from-60% to-transparent pt-9 pb-safe">
      <div className="mx-auto flex max-w-md items-center gap-2.5 px-4">
        <nav aria-label="Secciones" className="pointer-events-auto flex h-16 min-w-0 flex-1 gap-0.5 rounded-full bg-white p-1.5 shadow-float">
          {ITEMS.map(({ to, label, Icon, under }) => {
            const active = pathname === to || under.some((p) => pathname.startsWith(p))
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-full text-[12px] leading-[14px] ${
                  active ? 'bg-sage-100 font-semibold text-sage' : 'font-medium text-soft'
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2.2 : 1.9} />
                {label}
              </Link>
            )
          })}
        </nav>
        <button
          onClick={() => open({ kind: 'menu' })}
          aria-label="Añadir"
          className="pointer-events-auto grid size-16 shrink-0 place-items-center rounded-full bg-sage text-white shadow-[0_8px_24px_rgb(79_100_83/0.32)] active:bg-sage/90"
        >
          <Plus size={28} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}
