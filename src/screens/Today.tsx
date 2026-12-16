import { CalendarDays, CheckSquare, ChevronLeft, ChevronRight, Coffee, ShoppingBasket, StickyNote } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar } from '../components/Avatar'
import { Chip } from '../components/Checkbox'
import { DayStrip } from '../components/DayStrip'
import { EventEditor } from '../components/EventEditor'
import { EventRow } from '../components/EventRow'
import { GoogleEventRow } from '../components/GoogleEventRow'
import { Fab } from '../components/Fab'
import { MealEditor } from '../components/MealEditor'
import { MealRow } from '../components/MealRow'
import { NoteCard, NoteGrid } from '../components/NoteCard'
import { NoteEditor } from '../components/NoteEditor'
import { ScopeToggle } from '../components/ScopeToggle'
import { Sheet, SheetAction } from '../components/Sheet'
import { TaskEditor } from '../components/TaskEditor'
import { TaskRow } from '../components/TaskRow'
import { useToast } from '../components/Toast'
import { Button, Card, EmptyState, inputClass, SectionTitle } from '../components/ui'
import type { CalendarEvent, MealSlot, Note, Task } from '../data/types'
import { addDays, greeting, isSameDay, longDate, monthYear, weekOf } from '../logic/dates'
import { dayIndicators, eventsForDay, eventsInScope } from '../logic/events'
import { googleEventsForDay, mergePlans, withGoogleDots } from '../logic/googleSync'
import { decideAdd, listsInScope } from '../logic/lists'
import { mealId, SLOTS } from '../logic/meals'
import { notesInScope, sortNotes } from '../logic/notes'
import { dayKey, dueLabel, tasksForDay, tasksInScope } from '../logic/tasks'
import { useActiveHousehold, useBackend, useScope } from '../state/app'
import { useEvents, useLists, useNotes, useTasks } from '../state/content'
import { useEventActions } from '../state/eventActions'
import { useGoogleCalendar, useGoogleEvents } from '../state/google'
import { useMenuWindow } from '../state/menu'
import { useNoteActions } from '../state/noteActions'
import { useTaskActions } from '../state/taskActions'
import { ListCard } from './ListsScreen'
import { Screen } from './AppLayout'

export function Today() {
  const { me, household, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const allTasks = useTasks()
  const allLists = useLists()
  const allEvents = useEvents()
  const actions = useTaskActions()
  const eventActions = useEventActions()
  const allNotes = useNotes()
  const noteActions = useNoteActions()
  const { meals: mealRepo } = useBackend()
  const navigate = useNavigate()
  const [now] = useState(() => new Date())
  const [selected, setSelected] = useState(now)
  const [adding, setAdding] = useState<null | 'menu' | 'task' | 'item' | 'event' | 'note'>(null)
  const [editing, setEditing] = useState<Task | null>(null)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
  const [editingMeal, setEditingMeal] = useState<MealSlot | null>(null)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const isToday = isSameDay(selected, now)
  const personal = scope === 'personal' && showToggle
  const today = dayKey(now)
  const selectedKey = dayKey(selected)

  const tasks = useMemo(() => tasksInScope(allTasks ?? [], scope, me.uid, showToggle), [allTasks, scope, me.uid, showToggle])
  const rows = useMemo(() => tasksForDay(tasks, selectedKey, today), [tasks, selectedKey, today])
  const events = useMemo(() => eventsInScope(allEvents ?? [], scope, me.uid, showToggle), [allEvents, scope, me.uid, showToggle])
  const week = weekOf(selected)
  const { calendars: googleCalendars } = useGoogleCalendar()
  const googleEvents = useGoogleEvents(dayKey(week[0]), dayKey(week[6]))
  const indicators = useMemo(
    () => withGoogleDots(dayIndicators(tasks, events, weekOf(selected), today, members), googleEvents, weekOf(selected)),
    [tasks, events, selected, today, members, googleEvents],
  )
  const dayEvents = eventsForDay(events, selectedKey)
  const dayGoogle = googleEventsForDay(googleEvents, selectedKey)
  const { byId: mealsById, history } = useMenuWindow(dayKey(week[0]), dayKey(week[6]))
  const someday = tasks.filter((t) => !t.done && !t.due).length
  const lists = listsInScope(allLists ?? [], scope, me.uid, showToggle)
  const pinnedNotes = sortNotes(notesInScope(allNotes ?? [], scope, me.uid, showToggle)).filter((n) => n.pinned)

  // Una tarea nueva desde Hoy cae en el día elegido (o hoy, si el elegido ya pasó).
  const newTaskDue = selectedKey < today ? today : selectedKey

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
      <DayStrip selected={selected} onSelect={setSelected} today={now} indicators={indicators} />

      <SectionTitle
        action={
          <Link to="/calendario" className="text-[13px] font-medium text-sage">
            Abrir
          </Link>
        }
      >
        Planes
      </SectionTitle>
      {dayEvents.length + dayGoogle.length > 0 ? (
        <Card className="divide-y divide-line p-0">
          {mergePlans(dayEvents, dayGoogle).map((p) =>
            p.kind === 'homesync' ? (
              <EventRow key={p.event.id} event={p.event} members={members} me={me.uid} onOpen={() => setEditingEvent(p.event)} />
            ) : (
              <GoogleEventRow key={p.event.id} event={p.event} calendars={googleCalendars ?? []} />
            ),
          )}
        </Card>
      ) : (
        <button className="block w-full text-left" onClick={() => setAdding('event')}>
          <EmptyState
            icon={<CalendarDays size={20} />}
            title="Sin planes"
            text={isToday ? 'Nada en el calendario hoy. Toca para apuntar algo.' : 'Nada en el calendario ese día. Toca para apuntar algo.'}
          />
        </button>
      )}

      <SectionTitle
        action={
          <Link to="/tareas" className="text-[13px] font-medium text-sage">
            Ver todas
          </Link>
        }
      >
        Tareas
      </SectionTitle>
      {rows.length > 0 ? (
        <Card className="divide-y divide-line p-0">
          {rows.map(({ task, kind }) => (
            <TaskRow
              key={task.id}
              task={task}
              kind={kind}
              members={members}
              today={today}
              showDue={kind === 'overdue'}
              onToggle={() => actions.toggle(task)}
              onOpen={() => setEditing(task)}
            />
          ))}
        </Card>
      ) : (
        <EmptyState
          icon={<CheckSquare size={20} />}
          title={personal ? 'Nada pendiente para ti' : 'Todo en orden por casa'}
          text={selectedKey < today ? 'Ese día no se marcó nada como hecho.' : isToday ? 'Nada para hoy. ¡A disfrutar!' : 'Nada apuntado para ese día.'}
        />
      )}
      {isToday && someday > 0 && (
        <Link to="/tareas" className="mt-2 flex items-center gap-2 px-2 text-[13px] text-muted">
          <Coffee size={15} className="text-sage" />
          {someday === 1 ? 'Hay 1 tarea sin prisa' : `Hay ${someday} tareas sin prisa`}, por si te sobra un rato.
        </Link>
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
          <MealRow key={slot} slot={slot} meal={mealsById.get(mealId(selectedKey, slot))} members={members} onOpen={() => setEditingMeal(slot)} />
        ))}
      </Card>

      <SectionTitle
        action={
          lists.length > 0 && (
            <Link to="/listas" className="text-[13px] font-medium text-sage">
              Ver listas
            </Link>
          )
        }
      >
        Compra
      </SectionTitle>
      {lists.length > 0 ? (
        <div className="space-y-2">
          {lists.slice(0, 3).map((l) => (
            <ListCard key={l.id} list={l} compact />
          ))}
        </div>
      ) : (
        <Link to="/listas" className="block">
          <EmptyState icon={<ShoppingBasket size={20} />} title="Sin listas" text="Crea una lista por tienda y compartidla al instante." />
        </Link>
      )}

      {pinnedNotes.length > 0 && (
        <>
          <SectionTitle
            action={
              <Link to="/listas/notas" className="text-[13px] font-medium text-sage">
                Ver notas
              </Link>
            }
          >
            Notas
          </SectionTitle>
          <NoteGrid>
            {pinnedNotes.slice(0, 4).map((n) => (
              <NoteCard
                key={n.id}
                note={n}
                members={members}
                showAuthor={members.length > 1}
                clamp={5}
                onOpen={() => setEditingNote(n)}
                onTogglePin={() => noteActions.togglePin(n)}
              />
            ))}
          </NoteGrid>
          {pinnedNotes.length > 4 && (
            <Link to="/listas/notas" className="mt-1 block px-2 text-[13px] text-muted">
              {pinnedNotes.length - 4 === 1 ? 'Y 1 nota fijada más' : `Y ${pinnedNotes.length - 4} notas fijadas más`}
            </Link>
          )}
        </>
      )}

      <Fab onClick={() => setAdding('menu')} />

      <Sheet open={adding === 'menu'} onClose={() => setAdding(null)} title="Añadir">
        <SheetAction icon={<CheckSquare size={18} />} onClick={() => setAdding('task')} hint={dueLabel(newTaskDue, today)}>
          Tarea
        </SheetAction>
        <SheetAction icon={<CalendarDays size={18} />} onClick={() => setAdding('event')} hint={dueLabel(newTaskDue, today)}>
          Evento
        </SheetAction>
        <SheetAction
          icon={<ShoppingBasket size={18} />}
          onClick={() => (lists.length ? setAdding('item') : navigate('/listas'))}
          hint={lists.length ? undefined : 'Primero crea una lista'}
        >
          Algo para la compra
        </SheetAction>
        <SheetAction icon={<StickyNote size={18} />} onClick={() => setAdding('note')} hint="Fíjala para verla aquí">
          Nota
        </SheetAction>
      </Sheet>

      <NoteEditor
        open={adding === 'note' || !!editingNote}
        onClose={() => {
          setAdding(null)
          setEditingNote(null)
        }}
        note={editingNote}
        defaults={{ scope: personal ? 'personal' : 'household', pinned: true }}
        showScope={showToggle}
        me={me.uid}
        onSave={(input) => noteActions.save(input, editingNote)}
        onDelete={editingNote ? () => noteActions.remove(editingNote) : undefined}
      />

      <TaskEditor
        open={adding === 'task' || !!editing}
        onClose={() => {
          setAdding(null)
          setEditing(null)
        }}
        task={editing}
        defaults={{ due: newTaskDue, scope }}
        members={members}
        me={me.uid}
        showScope={showToggle}
        onSave={(input) => actions.save(input, editing)}
        onDelete={editing ? () => actions.remove(editing) : undefined}
      />

      <EventEditor
        open={adding === 'event' || !!editingEvent}
        onClose={() => {
          setAdding(null)
          setEditingEvent(null)
        }}
        event={editingEvent}
        defaults={{ date: newTaskDue, scope }}
        members={members}
        me={me.uid}
        showScope={showToggle}
        onSave={(input) => eventActions.save(input, editingEvent)}
        onDelete={editingEvent ? () => eventActions.remove(editingEvent) : undefined}
      />

      <MealEditor
        target={editingMeal ? { date: selectedKey, slot: editingMeal } : null}
        onClose={() => setEditingMeal(null)}
        meal={editingMeal ? mealsById.get(mealId(selectedKey, editingMeal)) : undefined}
        history={history}
        members={members}
        me={me.uid}
        onSave={(input) => void mealRepo.setMeal(household.id, me.uid, input)}
        onDelete={editingMeal ? () => void mealRepo.deleteMeal(household.id, selectedKey, editingMeal) : undefined}
      />

      <QuickAddItem open={adding === 'item'} onClose={() => setAdding(null)} lists={lists} />
    </Screen>
  )
}

/** Apuntar algo rápido en una lista sin salir de Hoy. */
function QuickAddItem({ open, onClose, lists }: { open: boolean; onClose: () => void; lists: { id: string; name: string }[] }) {
  const { lists: repo } = useBackend()
  const { household, me } = useActiveHousehold()
  const toast = useToast()
  const [listId, setListId] = useState<string | null>(null)
  const [text, setText] = useState('')
  const target = listId && lists.some((l) => l.id === listId) ? listId : (lists[0]?.id ?? null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value || !target) return
    const name = lists.find((l) => l.id === target)?.name
    // Para no duplicar, miramos lo que ya hay en la lista una sola vez.
    // `done` evita repetir: al apuntar, la lista avisa otra vez de inmediato.
    let done = false
    const off = repo.watchItems(household.id, target, (items) => {
      if (done) return
      done = true
      queueMicrotask(() => off())
      const d = decideAdd(items, value)
      if (d.kind === 'duplicate') toast(`Ya estaba en ${name}`)
      else {
        if (d.kind === 'recheck') void repo.updateItem(household.id, target, d.id, { checked: false, checkedBy: null })
        else void repo.addItem(household.id, target, me.uid, value)
        toast(`Apuntado en ${name}`)
      }
    })
    setText('')
  }

  return (
    <Sheet open={open} onClose={onClose} title="Apuntar para la compra">
      <form onSubmit={submit}>
        <input className={inputClass} placeholder="Leche, pan, detergente…" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} autoFocus aria-label="Artículo" />
        {lists.length > 1 && (
          <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
            {lists.map((l) => (
              <Chip key={l.id} active={l.id === target} onClick={() => setListId(l.id)}>
                {l.name}
              </Chip>
            ))}
          </div>
        )}
        <Button type="submit" className="mt-4 w-full" disabled={!text.trim()}>
          Apuntar
        </Button>
      </form>
    </Sheet>
  )
}
