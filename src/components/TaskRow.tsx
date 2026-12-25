import type { Member, Task } from '../data/types'
import { type DayRowKind, taskDetail } from '../logic/tasks'
import { Avatar } from './Avatar'
import { Checkbox } from './Checkbox'

/** Una tarea en una lista: círculo, título, una frase con el detalle y responsable. */
export function TaskRow({
  task,
  members,
  me,
  today,
  kind,
  showDue = false,
  onToggle,
  onOpen,
}: {
  task: Task
  members: Member[]
  me: string
  today: string
  /** En la vista de un día: cómo aparece ese día. */
  kind?: DayRowKind
  /** Decir para cuándo es (si el sitio donde sale no lo deja claro ya). */
  showDue?: boolean
  onToggle: () => void
  onOpen: () => void
}) {
  const assignee = members.find((m) => m.uid === task.assignee)
  const done = kind ? kind === 'done' : task.done
  const projected = kind === 'projected'
  const detail = taskDetail(task, { today, members, me, done, showDue })
  return (
    <div className={`flex min-h-[60px] items-center gap-1 py-0.5 pr-3.5 pl-1.5 ${projected ? 'opacity-60' : ''}`}>
      <Checkbox
        checked={done}
        onChange={onToggle}
        disabled={projected || (kind === 'done' && !task.done)}
        label={`${done ? 'Desmarcar' : 'Marcar como hecha'}: ${task.title}`}
      />
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 self-stretch py-1.5 text-left">
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-2 text-[16px] leading-[22px] font-medium ${done ? 'text-muted line-through' : ''}`}>{task.title}</span>
          {detail.text && <span className={`block truncate text-[13px] leading-[18px] ${detail.late ? 'text-danger' : 'text-muted'}`}>{detail.text}</span>}
        </span>
        {assignee && <Avatar member={assignee} size={28} />}
      </button>
    </div>
  )
}
