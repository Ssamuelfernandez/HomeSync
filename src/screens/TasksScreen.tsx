import { ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Chip } from '../components/Checkbox'
import { PageHeader, PageTitle } from '../components/Headers'
import { TaskRow } from '../components/TaskRow'
import { Card, EmptyState, Loading, SectionTitle } from '../components/ui'
import type { Task } from '../data/types'
import { sortMembers } from '../logic/members'
import { type Bucket, dayKey, groupTasks, tasksInScope } from '../logic/tasks'
import { useActiveHousehold, useScope } from '../state/app'
import { useTasks } from '../state/content'
import { useEditors } from '../state/editors'
import { useTaskActions } from '../state/taskActions'
import { Screen } from './AppLayout'

const SECTIONS: { bucket: Exclude<Bucket, 'done'>; title: string }[] = [
  { bucket: 'overdue', title: 'Atrasadas' },
  { bucket: 'today', title: 'Hoy' },
  { bucket: 'upcoming', title: 'Próximas' },
  { bucket: 'someday', title: 'Sin prisa' },
]

/** Todas, las de una persona (su uid) o las que no son de nadie. */
type Filter = 'all' | 'free' | (string & {})

export function TasksScreen() {
  const all = useTasks()
  const { me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const actions = useTaskActions()
  const { open } = useEditors()
  const [picked, setFilter] = useState<Filter>('all')
  const [showDone, setShowDone] = useState(false)
  const [today] = useState(() => dayKey(new Date()))
  // El filtro por persona solo tiene sentido en la vista del hogar y si hay más de una.
  const showFilter = scope === 'household' && members.length > 1
  const filter = showFilter ? picked : 'all'

  const groups = useMemo(() => {
    const list = tasksInScope(all ?? [], scope, me.uid, showToggle)
    return groupTasks(
      filter === 'all' ? list : list.filter((t) => t.assignee === (filter === 'free' ? null : filter)),
      today,
    )
  }, [all, scope, me.uid, showToggle, filter, today])
  const empty = SECTIONS.every(({ bucket }) => groups[bucket].every((t) => t.done))

  const row = (t: Task) => (
    <TaskRow
      key={t.id}
      task={t}
      members={members}
      me={me.uid}
      today={today}
      showDue={t.due !== today}
      onToggle={() => actions.toggle(t)}
      onOpen={() => open({ kind: 'task', task: t })}
    />
  )

  return (
    <Screen>
      <PageHeader>
        <PageTitle>Tareas</PageTitle>
      </PageHeader>

      {showFilter && (
        <div role="group" aria-label="De quién" className="no-scrollbar -mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
            Todas
          </Chip>
          {sortMembers(members, me.uid).map((m) => (
            <Chip key={m.uid} active={filter === m.uid} onClick={() => setFilter(m.uid)} label={m.uid === me.uid ? 'Las mías' : `Las de ${m.displayName}`} className="w-13">
              <Avatar member={m} size={30} />
            </Chip>
          ))}
          <Chip active={filter === 'free'} onClick={() => setFilter('free')}>
            Sin dueño
          </Chip>
        </div>
      )}

      {all === undefined ? (
        <Loading />
      ) : (
        <>
          {empty && (
            <div className="mt-5">
              <EmptyState
                kind="task"
                title="Nada pendiente"
                text={filter === 'all' ? 'Toca + para apuntar algo. Solo hace falta el título.' : 'Prueba a ver las de todos.'}
              />
            </div>
          )}
          {SECTIONS.map(
            ({ bucket, title }) =>
              groups[bucket].length > 0 && (
                <section key={bucket}>
                  <SectionTitle tone={bucket === 'overdue' ? 'text-danger' : undefined}>
                    {title}
                    <span className="ml-2 text-[14px] font-normal tracking-normal text-muted">{groups[bucket].length}</span>
                  </SectionTitle>
                  <Card className="divide-y divide-line">{groups[bucket].map(row)}</Card>
                </section>
              ),
          )}
          {groups.done.length > 0 && (
            <section>
              <button onClick={() => setShowDone(!showDone)} aria-expanded={showDone} className="mt-4 mb-1 flex min-h-11 items-center gap-1.5 px-1 text-[15px] font-semibold text-muted">
                Hechas
                <span className="font-normal">{groups.done.length}</span>
                <ChevronDown size={18} className={`transition-transform ${showDone ? 'rotate-180' : ''}`} />
              </button>
              {showDone && <Card className="divide-y divide-line">{groups.done.slice(0, 30).map(row)}</Card>}
            </section>
          )}
        </>
      )}
    </Screen>
  )
}
