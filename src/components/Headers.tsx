import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useGoBack } from '../state/goBack'
import { ScopeToggle } from './ScopeToggle'

const titleClass = 'text-[28px] leading-9 font-bold tracking-tight max-[389px]:text-[25px] max-[339px]:text-[22px]'

/** Cabecera de las secciones: título a la izquierda y selector Hogar · Mío a la derecha. */
export function PageHeader({ children, scope = true }: { children: ReactNode; scope?: boolean }) {
  return (
    <header className="flex min-h-11 items-center justify-between gap-2 pt-2">
      {children}
      {scope && <ScopeToggle />}
    </header>
  )
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className={titleClass}>{children}</h1>
}

/** Títulos que hacen de pestañas entre pantallas hermanas (Agenda y Menú, Compra y Notas). */
function TitleTabs({ label, tabs }: { label: string; tabs: { to: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="flex items-baseline gap-3.5 max-[389px]:gap-2">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end replace className="leading-[44px] whitespace-nowrap">
          {({ isActive }) =>
            isActive ? (
              <h1 className={titleClass}>{t.label}</h1>
            ) : (
              <span className="text-[20px] font-semibold tracking-tight text-muted max-[389px]:text-[18px] max-[339px]:text-[16px]">{t.label}</span>
            )
          }
        </NavLink>
      ))}
    </nav>
  )
}

export function AgendaTabs() {
  return (
    <TitleTabs
      label="Agenda y menú"
      tabs={[
        { to: '/calendario', label: 'Agenda' },
        { to: '/calendario/menu', label: 'Menú' },
      ]}
    />
  )
}

export function ListTabs() {
  return (
    <TitleTabs
      label="Compra y notas"
      tabs={[
        { to: '/listas', label: 'Compra' },
        { to: '/listas/notas', label: 'Notas' },
      ]}
    />
  )
}

/** Cabecera de las pantallas interiores: volver, título, detalle y acción opcional. */
export function BackHeader({
  fallback,
  title,
  detail,
  action,
}: {
  /** Adónde volver si se entró directamente por el enlace. */
  fallback: string
  title: ReactNode
  detail?: ReactNode
  action?: ReactNode
}) {
  const goBack = useGoBack(fallback)
  return (
    <header className="flex min-h-11 items-center gap-1.5 pt-2">
      <button onClick={goBack} aria-label="Volver" className="-ml-3 grid size-11 shrink-0 place-items-center rounded-full active:bg-track">
        <ChevronLeft size={24} />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="flex items-center gap-1.5 text-[24px] leading-[30px] font-bold tracking-tight">{title}</h1>
        {detail && <p className="truncate text-[14px] leading-5 text-muted">{detail}</p>}
      </div>
      {action}
    </header>
  )
}
