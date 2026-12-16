import { CheckSquare, ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Chip } from '../components/Checkbox'
import { Fab } from '../components/Fab'
import { ScopeToggle } from '../components/ScopeToggle'
import { TaskEditor } from '../components/TaskEditor'
import { TaskRow } from '../components/TaskRow'
import { Card, EmptyState, SectionTitle, Spinner } from '../components/ui'
import type { Task } from '../data/types'
import { dayKey, groupTasks, tasksInScope, type Bucket } from '../logic/tasks'
import { useActiveHousehold, useScope } from '../state/app'
import { useTasks } from '../state/content'
import { useTaskActions } from '../state/taskActions'
import { Screen } from './AppLayout'

const TITLES: Record<Exclude<Bucket, 'done'>, string> = {
  overdue: 'Atrasadas',
  today: 'Hoy',
  upcoming: 'Próximas',
  someday: 'Sin prisa',
}

type Filter = 'all' | 'mine' | 'free'

export function TasksScreen() {
  const all = useTasks()
  const { me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const actions = useTaskActions()
  const [filter, setFilter] = useState<Filter>('all')
  const [showDone, setShowDone] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [creating, setCreating] = useState(false)
  const [today] = useState(() => dayKey(new Date()))

  const groups = useMemo(() => {
    let list = tasksInScope(all ?? [], scope, me.uid, showToggle)
    if (scope === 'household' && filter === 'mine') list = list.filter((t) => t.assignee === me.uid)
    if (scope === 'household' && filter === 'free') list = list.filter((t) => !t.assignee)
    return groupTasks(list, today)
  }, [all, scope, me.uid, showToggle, filter, today])

  const pendingCount = groups.overdue.length + groups.today.length + groups.upcoming.length + groups.someday.length
  const showFilter = scope === 'household' && members.length > 1

  const row = (t: Task) => (
    <TaskRow
      key={t.id}
      task={t}
      members={members}
      today={today}
      showDue={!t.done && t.due !== null && t.due !== today}
      onToggle={() => actions.toggle(t)}
      onOpen={() => setEditing(t)}
    />
  )

  return (
    <Screen>
      <header className="pt-4">
        <h1 className="text-[28px] font-semibold tracking-tight">Tareas</h1>
        <p className="text-[14px] text-muted">
          {all === undefined ? ' ' : pendingCount === 0 ? 'Nada pendiente' : pendingCount === 1 ? '1 pendiente' : `${pendingCount} pendientes`}
        </p>
      </header>

      <div className="mt-5 flex justify-center">
        <ScopeToggle />
      </div>

      {showFilter && (
        <div className="mt-4 flex gap-2">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
            Todas
          </Chip>
          <Chip active={filter === 'mine'} onClick={() => setFilter('mine')}>
            Para mí
          </Chip>
          <Chip active={filter === 'free'} onClick={() => setFilter('free')}>
            Sin asignar
          </Chip>
        </div>
      )}

      {all === undefined ? (
        <div className="mt-10 flex justify-center text-sage">
          <Spinner />
        </div>
      ) : pendingCount === 0 && groups.done.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<CheckSquare size={20} />}
            title={filter === 'all' ? 'Sin tareas' : 'Nada por aquí'}
            text="Toca + para apuntar la primera. Solo hace falta el título."
          />
        </div>
      ) : (
        <>
          {(Object.keys(TITLES) as (keyof typeof TITLES)[]).map(
            (b) =>
              groups[b].length > 0 && (
                <section key={b}>
                  <SectionTitle>
                    {TITLES[b]}
                    <span className="ml-2 text-[14px] font-normal text-muted">{groups[b].length}</span>
                  </SectionTitle>
                  <Card className="divide-y divide-line p-0">{groups[b].map(row)}</Card>
                </section>
              ),
          )}
          {groups.done.length > 0 && (
            <section>
              <button onClick={() => setShowDone(!showDone)} className="mt-6 mb-2 flex items-center gap-1 px-1 text-[15px] font-medium text-muted">
                Hechas ({groups.done.length})
                <ChevronDown size={17} className={`transition-transform ${showDone ? 'rotate-180' : ''}`} />
              </button>
              {showDone && <Card className="divide-y divide-line p-0">{groups.done.slice(0, 30).map(row)}</Card>}
            </section>
          )}
        </>
      )}

      <Fab onClick={() => setCreating(true)} label="Nueva tarea" />

      <TaskEditor
        open={creating || !!editing}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
        task={editing}
        defaults={{ due: today, scope }}
        members={members}
        me={me.uid}
        showScope={showToggle}
        onSave={(input) => actions.save(input, editing)}
        onDelete={editing ? () => actions.remove(editing) : undefined}
      />
    </Screen>
  )
}
