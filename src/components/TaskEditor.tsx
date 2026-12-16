import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Member, Repeat, RepeatUnit, Scope, Task, TaskInput } from '../data/types'
import { addDays } from '../logic/dates'
import { agoLabel, dayKey } from '../logic/tasks'
import { Avatar } from './Avatar'
import { Chip, Switch } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, inputClass } from './ui'

type When = 'today' | 'tomorrow' | 'date' | 'none'

const UNITS: { unit: RepeatUnit; label: string; plural: string }[] = [
  { unit: 'day', label: 'Cada día', plural: 'días' },
  { unit: 'week', label: 'Cada semana', plural: 'semanas' },
  { unit: 'month', label: 'Cada mes', plural: 'meses' },
]

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 mb-2 px-1 text-[13px] font-medium text-muted">{children}</p>
}

/**
 * Hoja para crear o editar una tarea. Solo el título es obligatorio;
 * todo lo demás (fecha, responsable, repetición, turnos) es opcional.
 */
export function TaskEditor({
  open,
  onClose,
  task,
  defaults,
  members,
  me,
  showScope,
  onSave,
  onDelete,
}: {
  open: boolean
  onClose: () => void
  /** Si viene, se edita; si no, se crea. */
  task?: Task | null
  defaults: { due: string | null; scope: Scope }
  members: Member[]
  me: string
  /** Mostrar "Solo para mí" (se oculta si vives solo). */
  showScope: boolean
  onSave: (input: TaskInput) => void
  onDelete?: () => void
}) {
  if (!open) return null
  // Se monta de nuevo cada vez que se abre, así el estado parte de la tarea o de los valores por defecto.
  return (
    <Sheet open onClose={onClose} title={task ? 'Editar tarea' : 'Nueva tarea'}>
      <EditorBody
        key={task?.id ?? 'new'}
        {...{ task, defaults, members, me, showScope, onSave, onDelete, onClose }}
      />
    </Sheet>
  )
}

function EditorBody({
  task,
  defaults,
  members,
  me,
  showScope,
  onSave,
  onDelete,
  onClose,
}: {
  task?: Task | null
  defaults: { due: string | null; scope: Scope }
  members: Member[]
  me: string
  showScope: boolean
  onSave: (input: TaskInput) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [now] = useState(() => new Date())
  const today = dayKey(now)
  const tomorrow = dayKey(addDays(now, 1))
  const initialDue = task ? task.due : defaults.due

  const [title, setTitle] = useState(task?.title ?? '')
  const [due, setDue] = useState<string | null>(initialDue)
  const [when, setWhen] = useState<When>(
    initialDue === null ? 'none' : initialDue === today ? 'today' : initialDue === tomorrow ? 'tomorrow' : 'date',
  )
  const [scope, setScope] = useState<Scope>(task?.scope ?? defaults.scope)
  const [assignee, setAssignee] = useState<string | null>(task?.assignee ?? null)
  const [repeat, setRepeat] = useState<Repeat | null>(task?.repeat ?? null)
  const [rotation, setRotation] = useState<string[] | null>(task?.rotation ?? null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const shared = scope === 'household' && members.length > 1
  const lastBy = members.find((m) => m.uid === task?.lastDoneBy)

  const pickWhen = (w: When) => {
    setWhen(w)
    if (w === 'today') setDue(today)
    if (w === 'tomorrow') setDue(tomorrow)
    if (w === 'none') setDue(null)
    if (w === 'date' && (!due || due === today || due === tomorrow)) setDue(dayKey(addDays(now, 2)))
  }

  const toggleRotation = (on: boolean) => {
    if (!on) return setRotation(null)
    const all = members.map((m) => m.uid)
    setRotation(all)
    if (!assignee || !all.includes(assignee)) setAssignee(all[0])
  }

  const toggleInRotation = (uid: string) => {
    const cur = rotation ?? []
    const next = cur.includes(uid) ? cur.filter((u) => u !== uid) : members.map((m) => m.uid).filter((u) => u === uid || cur.includes(u))
    setRotation(next.length ? next : null)
    if (next.length && (!assignee || !next.includes(assignee))) setAssignee(next[0])
  }

  const save = () => {
    const isShared = scope === 'household'
    // Repetir sin fecha: empieza hoy.
    const finalDue = repeat && !due ? today : due
    onSave({
      title: title.trim(),
      scope,
      due: finalDue,
      repeat,
      assignee: isShared ? assignee : null,
      rotation: isShared && repeat && rotation?.length ? rotation : null,
    })
    onClose()
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (title.trim()) save()
      }}
    >
      <input
        className={inputClass}
        placeholder="¿Qué hay que hacer?"
        value={title}
        maxLength={80}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus={!task}
        aria-label="Título"
      />

      <Label>Cuándo</Label>
      <div className="flex flex-wrap gap-2">
        <Chip active={when === 'today'} onClick={() => pickWhen('today')}>
          Hoy
        </Chip>
        <Chip active={when === 'tomorrow'} onClick={() => pickWhen('tomorrow')}>
          Mañana
        </Chip>
        <Chip active={when === 'date'} onClick={() => pickWhen('date')}>
          Otro día
        </Chip>
        <Chip active={when === 'none'} onClick={() => pickWhen('none')}>
          Sin prisa
        </Chip>
      </div>
      {when === 'date' && (
        <input
          type="date"
          className={`${inputClass} mt-2`}
          value={due ?? ''}
          onChange={(e) => e.target.value && setDue(e.target.value)}
          aria-label="Fecha"
        />
      )}

      <Label>Repetir</Label>
      <div className="flex flex-wrap gap-2">
        <Chip active={!repeat} onClick={() => setRepeat(null)}>
          No
        </Chip>
        {UNITS.map((u) => (
          <Chip key={u.unit} active={repeat?.unit === u.unit} onClick={() => setRepeat({ every: repeat?.every ?? 1, unit: u.unit })}>
            {u.label}
          </Chip>
        ))}
      </div>
      {repeat && (
        <div className="mt-2 flex items-center gap-2 px-1 text-[14px] text-muted">
          Cada
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            value={repeat.every}
            onChange={(e) => setRepeat({ ...repeat, every: Math.min(365, Math.max(1, Number(e.target.value) || 1)) })}
            className="h-9 w-16 rounded-xl border border-line bg-white px-2 text-center text-[15px] text-ink"
            aria-label="Cada cuántos"
          />
          {UNITS.find((u) => u.unit === repeat.unit)?.[repeat.every === 1 ? 'label' : 'plural'].replace('Cada ', '')}
        </div>
      )}

      {shared && (
        <>
          <Label>Quién</Label>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            <Chip active={!assignee} onClick={() => setAssignee(null)}>
              Cualquiera
            </Chip>
            {members.map((m) => (
              <Chip key={m.uid} active={assignee === m.uid} onClick={() => setAssignee(m.uid)}>
                <Avatar member={m} size={22} />
                {m.uid === me ? 'Yo' : m.displayName}
              </Chip>
            ))}
          </div>

          {repeat && (
            <div className="mt-4 rounded-2xl bg-white p-3.5 shadow-soft">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium">Turnos</p>
                  <p className="text-[12.5px] text-muted">Cada vez que se hace, pasa a la siguiente persona.</p>
                </div>
                <Switch checked={!!rotation} onChange={toggleRotation} label="Turnos" />
              </div>
              {rotation && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {members.map((m) => (
                    <Chip key={m.uid} active={rotation.includes(m.uid)} onClick={() => toggleInRotation(m.uid)}>
                      <Avatar member={m} size={22} />
                      {m.uid === me ? 'Yo' : m.displayName}
                    </Chip>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {showScope && (!task || task.ownerId === me) && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium">Solo para mí</p>
            <p className="text-[12.5px] text-muted">Nadie más del hogar la verá.</p>
          </div>
          <Switch
            checked={scope === 'personal'}
            onChange={(v) => setScope(v ? 'personal' : 'household')}
            label="Solo para mí"
          />
        </div>
      )}

      {task?.lastDoneAt && (
        <p className="mt-4 px-1 text-[13px] text-muted">
          Última vez {agoLabel(task.lastDoneAt)}
          {lastBy ? ` por ${lastBy.uid === me ? 'ti' : lastBy.displayName}` : ''}.
        </p>
      )}

      <Button type="submit" className="mt-5 w-full" disabled={!title.trim()}>
        {task ? 'Guardar' : 'Añadir tarea'}
      </Button>
      {task && onDelete && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full text-danger"
          onClick={() => (confirmDelete ? (onDelete(), onClose()) : setConfirmDelete(true))}
        >
          <Trash2 size={17} />
          {confirmDelete ? 'Toca otra vez para borrar' : 'Borrar tarea'}
        </Button>
      )}
    </form>
  )
}
