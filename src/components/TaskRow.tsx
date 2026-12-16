import { Repeat2, Users } from 'lucide-react'
import type { Member, Task } from '../data/types'
import { agoLabel, dueLabel, repeatLabel, type DayRowKind } from '../logic/tasks'
import { Avatar } from './Avatar'
import { Checkbox } from './Checkbox'

/** Una tarea en una lista: círculo, título, detalles y responsable. */
export function TaskRow({
  task,
  members,
  today,
  kind,
  showDue = true,
  onToggle,
  onOpen,
}: {
  task: Task
  members: Member[]
  today: string
  /** En la pantalla Hoy: cómo aparece ese día. */
  kind?: DayRowKind
  showDue?: boolean
  onToggle: () => void
  onOpen: () => void
}) {
  const assignee = members.find((m) => m.uid === task.assignee)
  const lastBy = members.find((m) => m.uid === task.lastDoneBy)
  const done = kind ? kind === 'done' : task.done
  const projected = kind === 'projected'
  const overdue = !done && task.due !== null && task.due < today

  const meta: React.ReactNode[] = []
  if (showDue && !done && !projected) {
    if (task.due) meta.push(<span key="due" className={overdue ? 'font-medium text-danger' : ''}>{dueLabel(task.due, today)}</span>)
    else meta.push(<span key="due">Sin prisa</span>)
  }
  if (task.repeat)
    meta.push(
      <span key="rep" className="inline-flex items-center gap-1">
        <Repeat2 size={13} />
        {repeatLabel(task.repeat)}
      </span>,
    )
  if (task.rotation?.length)
    meta.push(
      <span key="rot" className="inline-flex items-center gap-1">
        <Users size={13} />
        Turnos
      </span>,
    )
  if (task.repeat && task.lastDoneAt && !done)
    meta.push(
      <span key="last">
        Última {agoLabel(task.lastDoneAt)}
        {lastBy ? `, ${lastBy.displayName}` : ''}
      </span>,
    )
  if (done) {
    const by = members.find((m) => m.uid === (task.done ? task.doneBy : task.lastDoneBy))
    if (by) meta.push(<span key="by">Hecha por {by.displayName}</span>)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      className={`flex w-full items-center gap-2 px-2.5 py-2.5 text-left ${projected ? 'opacity-55' : ''}`}
    >
      <Checkbox checked={done} onChange={onToggle} disabled={projected || (kind === 'done' && !task.done)} label={done ? 'Desmarcar' : 'Marcar como hecha'} />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-[15px] ${done ? 'text-muted line-through' : 'font-medium'}`}>{task.title}</p>
        {meta.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-muted [&>span:not(:last-child)]:after:ml-2 [&>span:not(:last-child)]:after:content-['·']">
            {meta}
          </p>
        )}
      </div>
      {assignee && <Avatar member={assignee} size={28} />}
    </div>
  )
}
