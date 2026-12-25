import { ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AgendaItem } from '../components/AgendaItem'
import { CalendarCard } from '../components/CalendarCard'
import { AgendaTabs, PageHeader } from '../components/Headers'
import { KindTile } from '../components/KindTile'
import { TaskRow } from '../components/TaskRow'
import { Card, DashedButton, SectionTitle } from '../components/ui'
import type { Member, Task } from '../data/types'
import { dayAgenda, entryTime } from '../logic/agenda'
import { addDays, dayTitle, monthDays, weekOf } from '../logic/dates'
import { dayIndicators, eventsForDay, eventsInScope, planCount } from '../logic/events'
import { googleEventsForDay, mergePlans, withGoogleDots } from '../logic/googleSync'
import { mealsOfDay, slotLabel } from '../logic/meals'
import { type DayRow, dayKey, tasksForDay, tasksInScope } from '../logic/tasks'
import { useActiveHousehold, useScope } from '../state/app'
import { useEvents, useMeals, useTasks } from '../state/content'
import { useAddDay, useEditors } from '../state/editors'
import { useGoogleCalendar, useGoogleEvents } from '../state/google'
import { useTaskActions } from '../state/taskActions'
import { Screen } from './AppLayout'

const VIEW_KEY = 'homesync-calendar-view'

/** El día en orden: tareas, comidas y planes, con la hora a la izquierda. */
export function CalendarScreen() {
  const { me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const allTasks = useTasks()
  const allEvents = useEvents()
  const taskActions = useTaskActions()
  const { open } = useEditors()
  const google = useGoogleCalendar()
  const [now] = useState(() => new Date())
  const [selected, setSelected] = useState(now)
  const [month, setMonth] = useState(() => localStorage.getItem(VIEW_KEY) === 'month')

  const today = dayKey(now)
  const key = dayKey(selected)
  const personal = scope === 'personal'
  useAddDay(key)

  const days = month ? monthDays(selected) : weekOf(selected)
  const meals = useMeals(key, key)
  const googleEvents = useGoogleEvents(dayKey(days[0]), dayKey(days[days.length - 1]))
  const tasks = useMemo(() => tasksInScope(allTasks ?? [], scope, me.uid, showToggle), [allTasks, scope, me.uid, showToggle])
  const events = useMemo(() => eventsInScope(allEvents ?? [], scope, me.uid, showToggle), [allEvents, scope, me.uid, showToggle])
  const indicators = withGoogleDots(dayIndicators(tasks, events, days, today), googleEvents, days)

  const plans = mergePlans(eventsForDay(events, key), googleEventsForDay(googleEvents, key))
  // Los huecos del menú se ofrecen si aún se está a tiempo y en la vista del hogar, que es de quien es el menú.
  const dayMeals = meals ? mealsOfDay(meals, key, { cook: personal ? me.uid : null, gaps: !personal && key >= today }) : []
  const agenda = dayAgenda(plans, dayMeals)
  const rows = tasksForDay(tasks, key, today)

  const toggleMonth = () => {
    localStorage.setItem(VIEW_KEY, month ? 'week' : 'month')
    setMonth(!month)
  }

  const step = (dir: 1 | -1) => {
    if (!month) return setSelected(addDays(selected, 7 * dir))
    // Al cambiar de mes, mismo día si existe; si no, el último.
    const target = new Date(selected.getFullYear(), selected.getMonth() + dir, 1)
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
    setSelected(new Date(target.getFullYear(), target.getMonth(), Math.min(selected.getDate(), last)))
  }

  return (
    <Screen>
      <PageHeader>
        <AgendaTabs />
      </PageHeader>

      <div className="mt-4">
        <CalendarCard selected={selected} onSelect={setSelected} onStep={step} today={now} month={month} onToggleMonth={toggleMonth} indicators={indicators} />
      </div>

      {google.status === 'expired' && (
        <button onClick={() => void google.connect()} className="mt-2.5 flex min-h-11 w-full items-center justify-between gap-3 rounded-full bg-plan-100 px-4 text-left text-[14px] text-plan">
          Google Calendar está en pausa
          <span className="font-semibold">Renovar</span>
        </button>
      )}

      <SectionTitle action={<span className="text-[14px] text-muted">{plans.length ? planCount(plans.length) : 'Sin planes'}</span>}>{dayTitle(selected, now)}</SectionTitle>
      <div className="space-y-2.5">
        {rows.length > 0 && (
          <TimelineRow time="Tareas">
            {/* `key` para que se cierre al cambiar de día. */}
            <DayTasks key={key} rows={rows} members={members} me={me.uid} today={today} onToggle={taskActions.toggle} onOpen={(task) => open({ kind: 'task', task })} />
          </TimelineRow>
        )}
        {agenda.map((entry) => (
          <TimelineRow key={entry.id} time={entryTime(entry)}>
            {entry.kind === 'meal' && !entry.meal ? (
              <DashedButton className="min-h-12" onClick={() => open({ kind: 'meal', target: { date: key, slot: entry.slot } })}>
                Elegir {slotLabel(entry.slot).toLowerCase()}
              </DashedButton>
            ) : (
              <Card>
                <AgendaItem
                  entry={entry}
                  withTime={false}
                  members={members}
                  me={me.uid}
                  calendars={google.calendars}
                  onOpen={() => {
                    if (entry.kind === 'homesync') open({ kind: 'event', event: entry.event })
                    else if (entry.kind === 'meal') open({ kind: 'meal', target: { date: key, slot: entry.slot } })
                  }}
                />
              </Card>
            )}
          </TimelineRow>
        ))}
        {plans.length === 0 && (
          <TimelineRow time="Planes">
            <DashedButton className="min-h-12" onClick={() => open({ kind: 'event' })}>
              Añadir un plan
            </DashedButton>
          </TimelineRow>
        )}
      </div>
    </Screen>
  )
}

function TimelineRow({ time, children }: { time: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[54px_minmax(0,1fr)] items-center gap-1.5">
      <span className="pl-1 text-[13px] leading-[17px] font-semibold text-muted">{time}</span>
      {children}
    </div>
  )
}

/** Las tareas del día, resumidas en una tarjeta que se despliega para marcarlas. */
function DayTasks({
  rows,
  members,
  me,
  today,
  onToggle,
  onOpen,
}: {
  rows: DayRow[]
  members: Member[]
  me: string
  today: string
  onToggle: (t: Task) => void
  onOpen: (t: Task) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const pending = rows.filter((r) => r.kind !== 'done')
  const list = rows.map(({ task, kind }) => (
    <TaskRow key={task.id} task={task} kind={kind} members={members} me={me} today={today} onToggle={() => onToggle(task)} onOpen={() => onOpen(task)} />
  ))
  // Una sola se ve entera: no hay nada que resumir.
  if (rows.length === 1) return <Card>{list}</Card>
  const n = pending.length
  const title = n === 0 ? `${rows.length} tareas hechas` : n === 1 ? '1 tarea por hacer' : `${n} tareas por hacer`
  return (
    <Card className={expanded ? 'divide-y divide-line' : ''}>
      <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="flex min-h-[62px] w-full items-center gap-3 py-2.5 pr-3.5 pl-3 text-left">
        <KindTile kind="task" />
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] leading-[21px] font-medium">{title}</span>
          {!expanded && <span className="block truncate text-[13px] leading-[18px] text-muted">{(n ? pending : rows).map((r) => r.task.title).join(', ')}</span>}
        </span>
        <ChevronDown size={20} className={`shrink-0 text-faint transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && list}
    </Card>
  )
}
