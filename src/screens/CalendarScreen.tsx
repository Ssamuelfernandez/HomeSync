import { CalendarDays, CalendarSync, CheckSquare, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CalendarTabs } from '../components/CalendarTabs'
import { DayStrip } from '../components/DayStrip'
import { EventEditor } from '../components/EventEditor'
import { EventRow } from '../components/EventRow'
import { Fab } from '../components/Fab'
import { GoogleCalendarSheet } from '../components/GoogleCalendarSheet'
import { GoogleEventRow } from '../components/GoogleEventRow'
import { MealEditor } from '../components/MealEditor'
import { MealRow } from '../components/MealRow'
import { MonthGrid } from '../components/MonthGrid'
import { ScopeToggle } from '../components/ScopeToggle'
import { Sheet, SheetAction } from '../components/Sheet'
import { TaskEditor } from '../components/TaskEditor'
import { TaskRow } from '../components/TaskRow'
import { Card, EmptyState, SectionTitle } from '../components/ui'
import type { CalendarEvent, MealSlot, Task } from '../data/types'
import { addDays, isSameDay, longDate, monthDays, monthYear, weekOf } from '../logic/dates'
import { dayIndicators, eventsForDay, eventsInScope } from '../logic/events'
import { googleEventsForDay, mergePlans, withGoogleDots } from '../logic/googleSync'
import { mealId, SLOTS } from '../logic/meals'
import { dayKey, fromKey, tasksForDay, tasksInScope } from '../logic/tasks'
import { useActiveHousehold, useBackend, useScope } from '../state/app'
import { useEvents, useTasks } from '../state/content'
import { useEventActions } from '../state/eventActions'
import { useGoogleCalendar, useGoogleEvents } from '../state/google'
import { useMenuWindow } from '../state/menu'
import { useTaskActions } from '../state/taskActions'
import { Screen } from './AppLayout'

type View = 'week' | 'month'
const VIEW_KEY = 'homesync-calendar-view'

export function CalendarScreen() {
  const { me, members, household } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const { meals: mealRepo } = useBackend()
  const allTasks = useTasks()
  const allEvents = useEvents()
  const taskActions = useTaskActions()
  const eventActions = useEventActions()
  const [now] = useState(() => new Date())
  const [selected, setSelected] = useState(now)
  const [view, setViewState] = useState<View>(() => (localStorage.getItem(VIEW_KEY) === 'month' ? 'month' : 'week'))
  const [adding, setAdding] = useState<null | 'menu' | 'event' | 'task'>(null)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [editingMeal, setEditingMeal] = useState<{ date: string; slot: MealSlot } | null>(null)
  const [googleOpen, setGoogleOpen] = useState(false)
  const google = useGoogleCalendar()

  const setView = (v: View) => {
    localStorage.setItem(VIEW_KEY, v)
    setViewState(v)
  }

  const today = dayKey(now)
  const key = dayKey(selected)
  const isToday = isSameDay(selected, now)
  const week = weekOf(selected)
  const { byId: mealsById, history } = useMenuWindow(dayKey(week[0]), dayKey(week[6]))

  const tasks = useMemo(() => tasksInScope(allTasks ?? [], scope, me.uid, showToggle), [allTasks, scope, me.uid, showToggle])
  const events = useMemo(() => eventsInScope(allEvents ?? [], scope, me.uid, showToggle), [allEvents, scope, me.uid, showToggle])
  const visibleDays = view === 'week' ? week : monthDays(selected)
  const googleEvents = useGoogleEvents(dayKey(visibleDays[0]), dayKey(visibleDays[visibleDays.length - 1]))
  const indicators = withGoogleDots(dayIndicators(tasks, events, visibleDays, today, members), googleEvents, visibleDays)
  const dayEvents = eventsForDay(events, key)
  const dayGoogle = googleEventsForDay(googleEvents, key)
  // Aviso discreto: la copia a Google está parada porque el permiso caducó.
  const googleNeedsRenew = google.status === 'expired' && !!google.settings.pushTo
  const dayTasks = tasksForDay(tasks, key, today).filter((r) => r.kind !== 'overdue')
  const newDate = key < today ? today : key

  const step = (dir: 1 | -1) => {
    if (view === 'week') setSelected(addDays(selected, 7 * dir))
    else {
      // Al cambiar de mes, mismo día si existe; si no, el último.
      const target = new Date(selected.getFullYear(), selected.getMonth() + dir, 1)
      const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
      setSelected(new Date(target.getFullYear(), target.getMonth(), Math.min(selected.getDate(), last)))
    }
  }

  return (
    <Screen>
      <header className="flex items-center justify-between gap-3 pt-4">
        <h1 className="text-[28px] font-semibold tracking-tight">Calendario</h1>
        <div className="flex items-center gap-2">
        {google.available && (
          <button
            aria-label="Google Calendar"
            onClick={() => setGoogleOpen(true)}
            className={`relative grid size-10 place-items-center rounded-full bg-white shadow-soft ${google.status === 'connected' ? 'text-sage' : 'text-muted'}`}
          >
            <CalendarSync size={18} />
            {googleNeedsRenew && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />}
          </button>
        )}
        <div className="flex rounded-full bg-white p-1 shadow-soft" role="tablist" aria-label="Vista">
          {(['week', 'month'] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`rounded-full px-3 py-1.5 text-[13px] font-medium ${view === v ? 'bg-ink text-white' : 'text-muted'}`}
            >
              {v === 'week' ? 'Semana' : 'Mes'}
            </button>
          ))}
        </div>
        </div>
      </header>
      <div className="mt-4 flex justify-center">
        <CalendarTabs />
      </div>
      <div className="mt-3 flex justify-center">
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
          <button aria-label={view === 'week' ? 'Semana anterior' : 'Mes anterior'} onClick={() => step(-1)} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronLeft size={18} />
          </button>
          <button aria-label={view === 'week' ? 'Semana siguiente' : 'Mes siguiente'} onClick={() => step(1)} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {view === 'week' ? (
        <DayStrip selected={selected} onSelect={setSelected} today={now} indicators={indicators} />
      ) : (
        <MonthGrid selected={selected} onSelect={setSelected} today={now} indicators={indicators} />
      )}

      <p className="mt-6 px-1 text-[13px] font-medium text-muted">{longDate(selected)}</p>

      <SectionTitle>Planes</SectionTitle>
      {dayEvents.length + dayGoogle.length > 0 ? (
        <Card className="divide-y divide-line p-0">
          {mergePlans(dayEvents, dayGoogle).map((p) =>
            p.kind === 'homesync' ? (
              <EventRow key={p.event.id} event={p.event} members={members} me={me.uid} onOpen={() => setEditingEvent(p.event)} />
            ) : (
              <GoogleEventRow key={p.event.id} event={p.event} calendars={google.calendars ?? []} />
            ),
          )}
        </Card>
      ) : (
        <button className="block w-full text-left" onClick={() => setAdding('event')}>
          <EmptyState icon={<CalendarDays size={20} />} title="Día libre" text="Toca para apuntar un plan o una cita." />
        </button>
      )}

      {dayTasks.length > 0 && (
        <>
          <SectionTitle
            action={
              <Link to="/tareas" className="text-[13px] font-medium text-sage">
                Ver todas
              </Link>
            }
          >
            Tareas
          </SectionTitle>
          <Card className="divide-y divide-line p-0">
            {dayTasks.map(({ task, kind }) => (
              <TaskRow
                key={task.id}
                task={task}
                kind={kind}
                members={members}
                today={today}
                showDue={false}
                onToggle={() => taskActions.toggle(task)}
                onOpen={() => setEditingTask(task)}
              />
            ))}
          </Card>
        </>
      )}

      <SectionTitle
        action={
          <Link to="/calendario/menu" className="text-[13px] font-medium text-sage">
            Ver menú
          </Link>
        }
      >
        Comida
      </SectionTitle>
      <Card className="divide-y divide-line p-0">
        {SLOTS.map(({ slot }) => (
          <MealRow key={slot} slot={slot} meal={mealsById.get(mealId(key, slot))} members={members} onOpen={() => setEditingMeal({ date: key, slot })} />
        ))}
      </Card>

      <Fab onClick={() => setAdding('menu')} />

      <GoogleCalendarSheet open={googleOpen} onClose={() => setGoogleOpen(false)} />

      <Sheet open={adding === 'menu'} onClose={() => setAdding(null)} title="Añadir">
        <SheetAction icon={<CalendarDays size={18} />} onClick={() => setAdding('event')} hint={longDate(fromKey(newDate))}>
          Evento
        </SheetAction>
        <SheetAction icon={<CheckSquare size={18} />} onClick={() => setAdding('task')}>
          Tarea
        </SheetAction>
      </Sheet>

      <EventEditor
        open={adding === 'event' || !!editingEvent}
        onClose={() => {
          setAdding(null)
          setEditingEvent(null)
        }}
        event={editingEvent}
        defaults={{ date: newDate, scope }}
        members={members}
        me={me.uid}
        showScope={showToggle}
        onSave={(input) => eventActions.save(input, editingEvent)}
        onDelete={editingEvent ? () => eventActions.remove(editingEvent) : undefined}
      />

      <TaskEditor
        open={adding === 'task' || !!editingTask}
        onClose={() => {
          setAdding(null)
          setEditingTask(null)
        }}
        task={editingTask}
        defaults={{ due: newDate, scope }}
        members={members}
        me={me.uid}
        showScope={showToggle}
        onSave={(input) => taskActions.save(input, editingTask)}
        onDelete={editingTask ? () => taskActions.remove(editingTask) : undefined}
      />

      <MealEditor
        target={editingMeal}
        onClose={() => setEditingMeal(null)}
        meal={editingMeal ? mealsById.get(mealId(editingMeal.date, editingMeal.slot)) : undefined}
        history={history}
        members={members}
        me={me.uid}
        onSave={(input) => void mealRepo.setMeal(household.id, me.uid, input)}
        onDelete={editingMeal ? () => void mealRepo.deleteMeal(household.id, editingMeal.date, editingMeal.slot) : undefined}
      />
    </Screen>
  )
}
