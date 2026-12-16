import { CalendarDays, CheckSquare, ChevronLeft, ChevronRight, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Avatar } from '../components/Avatar'
import { DayStrip } from '../components/DayStrip'
import { Fab } from '../components/Fab'
import { ScopeToggle } from '../components/ScopeToggle'
import { useToast } from '../components/Toast'
import { EmptyState, SectionTitle } from '../components/ui'
import { addDays, greeting, isSameDay, longDate, monthYear } from '../logic/dates'
import { useActiveHousehold, useScope } from '../state/app'
import { Screen } from './AppLayout'

export function Today() {
  const { me, household } = useActiveHousehold()
  const { scope } = useScope()
  const toast = useToast()
  const [now] = useState(() => new Date())
  const [selected, setSelected] = useState(now)
  const isToday = isSameDay(selected, now)
  const personal = scope === 'personal'

  return (
    <Screen>
      <header className="flex items-start justify-between pt-4">
        <div className="min-w-0">
          <p className="text-[14px] text-muted">{longDate(now)}</p>
          <p className="mt-2 text-[17px] text-ink/80">{greeting(now)},</p>
          <h1 className="truncate text-[30px] leading-tight font-semibold tracking-tight">{me.displayName}</h1>
          <p className="mt-0.5 truncate text-[14px] text-muted">{household.name}</p>
        </div>
        <Link to="/hogar/perfil" aria-label="Mi perfil" className="ml-3 shrink-0">
          <Avatar member={me} size={44} />
        </Link>
      </header>

      <div className="mt-5 flex justify-center">
        <ScopeToggle />
      </div>

      <div className="mt-5 mb-3 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-medium">{monthYear(selected)}</h2>
        <div className="flex items-center gap-1">
          {!isToday && (
            <button onClick={() => setSelected(now)} className="mr-1 rounded-full bg-white px-3 py-1 text-[13px] font-medium shadow-soft">
              Hoy
            </button>
          )}
          <button aria-label="Semana anterior" onClick={() => setSelected(addDays(selected, -7))} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Semana siguiente" onClick={() => setSelected(addDays(selected, 7))} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <DayStrip selected={selected} onSelect={setSelected} today={now} />

      <SectionTitle>Tareas</SectionTitle>
      <EmptyState
        icon={<CheckSquare size={20} />}
        title={personal ? 'Nada pendiente para ti' : 'Todo en orden por casa'}
        text={isToday ? 'Las tareas del día aparecerán aquí.' : 'Las tareas de ese día aparecerán aquí.'}
      />

      <SectionTitle>Calendario</SectionTitle>
      <EmptyState
        icon={<CalendarDays size={20} />}
        title="Sin planes"
        text={personal ? 'Tus citas y eventos aparecerán aquí.' : 'Los eventos de casa aparecerán aquí.'}
      />

      <SectionTitle>Comida</SectionTitle>
      <EmptyState icon={<UtensilsCrossed size={20} />} title="Menú sin decidir" text="Pronto podréis planificar las comidas de la semana." />

      <Fab onClick={() => toast('Muy pronto podrás añadir tareas, eventos y más')} />
    </Screen>
  )
}
