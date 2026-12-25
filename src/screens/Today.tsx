import { ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AgendaItem } from '../components/AgendaItem'
import { AvatarStack } from '../components/Avatar'
import { DayCard } from '../components/DayCard'
import { PageHeader, PageTitle } from '../components/Headers'
import { KindTile } from '../components/KindTile'
import { Logo } from '../components/Logo'
import { NoteCard, NoteGrid } from '../components/NoteCard'
import { TaskRow } from '../components/TaskRow'
import { Card, EmptyState, MoreLink, SectionTitle } from '../components/ui'
import { dayAgenda } from '../logic/agenda'
import { greeting, shortDay } from '../logic/dates'
import { eventsForDay, eventsInScope } from '../logic/events'
import { googleEventsForDay, mergePlans } from '../logic/googleSync'
import { listsInScope } from '../logic/lists'
import { mealsOfDay } from '../logic/meals'
import { sortMembers } from '../logic/members'
import { notesInScope, sortNotes } from '../logic/notes'
import { dayKey, tasksForDay, tasksInScope } from '../logic/tasks'
import { useActiveHousehold, useScope } from '../state/app'
import { useEvents, useItemsByList, useLists, useMeals, useNotes, useTasks } from '../state/content'
import { useEditors } from '../state/editors'
import { useGoogleCalendar, useGoogleEvents } from '../state/google'
import { useNoteActions } from '../state/noteActions'
import { useTaskActions } from '../state/taskActions'
import { Screen } from './AppLayout'

/** Notas fijadas que caben en Hoy; el resto, en su tablero. */
const MAX_NOTES = 4

/** Lo de hoy y nada más: qué queda por hacer, qué hay en la agenda y qué falta comprar. */
export function Today() {
  const { me, household, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const [now] = useState(() => new Date())
  const today = dayKey(now)
  const allTasks = useTasks()
  const allEvents = useEvents()
  const allLists = useLists()
  const allNotes = useNotes()
  const meals = useMeals(today, today)
  const { calendars } = useGoogleCalendar()
  const googleEvents = useGoogleEvents(today, today)
  const taskActions = useTaskActions()
  const noteActions = useNoteActions()
  const { open } = useEditors()
  const personal = scope === 'personal'

  const tasks = useMemo(() => tasksInScope(allTasks ?? [], scope, me.uid, showToggle), [allTasks, scope, me.uid, showToggle])
  const rows = tasksForDay(tasks, today, today)
  const done = rows.filter((r) => r.kind === 'done').length
  const someday = tasks.filter((t) => !t.done && !t.due).length

  const plans = mergePlans(eventsForDay(eventsInScope(allEvents ?? [], scope, me.uid, showToggle), today), googleEventsForDay(googleEvents, today))
  const agenda = dayAgenda(plans, mealsOfDay(meals ?? [], today, { cook: personal ? me.uid : null, gaps: false }))

  const lists = listsInScope(allLists ?? [], scope, me.uid, showToggle)
  const items = useItemsByList(lists.map((l) => l.id))
  const toBuy = lists.map((list) => ({ list, pending: (items[list.id] ?? []).filter((i) => !i.checked).length })).filter((l) => l.pending > 0)

  const pinned = sortNotes(notesInScope(allNotes ?? [], scope, me.uid, showToggle)).filter((n) => n.pinned)

  return (
    <Screen>
      <Link to="/hogar" className="flex min-h-11 items-center justify-between gap-3" aria-label={`${household.name}: personas y ajustes`}>
        <span className="flex min-w-0 items-center gap-2">
          <Logo size={28} />
          <span className="truncate text-[15px] font-semibold">{household.name}</span>
          <ChevronRight size={17} strokeWidth={2.2} className="shrink-0 text-muted" />
        </span>
        <AvatarStack members={sortMembers(members, me.uid)} max={4} ring="ring-ivory" />
      </Link>

      <PageHeader>
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
          <PageTitle>Hoy</PageTitle>
          <span className="text-[15px] whitespace-nowrap text-muted">{shortDay(now)}</span>
        </div>
      </PageHeader>

      {allTasks && allEvents && <DayCard greeting={`${greeting(now)}, ${me.displayName}`} pending={rows.length - done} done={done} plans={plans.length} />}

      <SectionTitle action={<MoreLink to="/tareas">Todas</MoreLink>}>Tareas</SectionTitle>
      {rows.length > 0 ? (
        <Card className="divide-y divide-line">
          {rows.map(({ task, kind }) => (
            <TaskRow
              key={task.id}
              task={task}
              kind={kind}
              members={members}
              me={me.uid}
              today={today}
              onToggle={() => taskActions.toggle(task)}
              onOpen={() => open({ kind: 'task', task })}
            />
          ))}
        </Card>
      ) : (
        allTasks && (
          <EmptyState
            kind="task"
            title={personal ? 'Nada pendiente para ti' : 'Todo en orden por casa'}
            text={someday === 0 ? 'No hay tareas para hoy.' : someday === 1 ? 'Hay 1 tarea sin prisa, por si te sobra un rato.' : `Hay ${someday} tareas sin prisa, por si te sobra un rato.`}
          />
        )
      )}

      <SectionTitle action={<MoreLink to="/calendario">Agenda</MoreLink>}>En la agenda</SectionTitle>
      {agenda.length > 0 ? (
        <Card className="divide-y divide-line">
          {agenda.map((entry) => (
            <AgendaItem
              key={entry.id}
              entry={entry}
              withTime
              members={members}
              me={me.uid}
              calendars={calendars}
              onOpen={() => {
                if (entry.kind === 'homesync') open({ kind: 'event', event: entry.event })
                else if (entry.kind === 'meal') open({ kind: 'meal', target: { date: today, slot: entry.slot } })
              }}
            />
          ))}
        </Card>
      ) : (
        allEvents && (
          <button className="block w-full text-left" onClick={() => open({ kind: 'event' })}>
            <EmptyState kind="plan" title="Sin planes" text="Toca para apuntar algo para hoy." />
          </button>
        )
      )}

      {toBuy.length > 0 && (
        <>
          <SectionTitle action={<MoreLink to="/listas">Listas</MoreLink>}>Falta comprar</SectionTitle>
          <div className="grid grid-cols-2 gap-2.5">
            {toBuy.map(({ list, pending }) => (
              <Link key={list.id} to={`/listas/${list.id}`} className="flex min-w-0 flex-col gap-2.5 rounded-card bg-white p-3.5 shadow-soft">
                <KindTile kind="shop" size={36} />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] leading-5 font-semibold">{list.name}</span>
                  <span className="block text-[13px] leading-[18px] text-muted">{pending === 1 ? '1 cosa' : `${pending} cosas`}</span>
                </span>
              </Link>
            ))}
          </div>
        </>
      )}

      {pinned.length > 0 && (
        <>
          <SectionTitle action={<MoreLink to="/listas/notas">{pinned.length > MAX_NOTES ? `Las ${pinned.length}` : 'Notas'}</MoreLink>}>Notas fijadas</SectionTitle>
          <NoteGrid>
            {pinned.slice(0, MAX_NOTES).map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                members={members}
                showAuthor={members.length > 1}
                clamp={5}
                onOpen={() => open({ kind: 'note', note })}
                onTogglePin={() => noteActions.togglePin(note)}
              />
            ))}
          </NoteGrid>
        </>
      )}
    </Screen>
  )
}
