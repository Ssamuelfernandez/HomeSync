import { CalendarDays, Repeat as RepeatIcon, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { Member, Repeat, RepeatUnit, Scope, Task, TaskInput } from '../data/types'
import { addDays } from '../logic/dates'
import { agoLabel, dayKey } from '../logic/tasks'
import { Avatar } from './Avatar'
import { Chip, SwitchRow } from './Checkbox'
import { PersonPicker } from './PersonPicker'
import { Sheet } from './Sheet'
import { Button, Card, FormLabel, inputClass, titleInputClass } from './ui'

type When = 'today' | 'tomorrow' | 'date' | 'none'

const UNITS: { unit: RepeatUnit; label: string; one: string; many: string }[] = [
  { unit: 'day', label: 'Diaria', one: 'día', many: 'días' },
  { unit: 'week', label: 'Semanal', one: 'semana', many: 'semanas' },
  { unit: 'month', label: 'Mensual', one: 'mes', many: 'meses' },
]

/**
 * Hoja para crear o editar una tarea. Solo el título es obligatorio;
 * todo lo demás (fecha, responsable, repetición, turnos) es opcional.
 */
export function TaskEditor({
  onClose,
  task,
  defaults,
  members,
  me,
  showScope,
  onSave,
  onDelete,
}: {
  onClose: () => void
  /** Si viene, se edita; si no, se crea. */
  task?: Task
  defaults: { due: string | null; scope: Scope }
  members: Member[]
  me: string
  /** Mostrar "Solo para mí" (se oculta si vives solo). */
  showScope: boolean
  onSave: (input: TaskInput) => void
  onDelete?: () => void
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
  const canChangeScope = showScope && (!task || task.ownerId === me)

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

  const unit = UNITS.find((u) => u.unit === repeat?.unit)

  return (
    <Sheet open onClose={onClose} title={task ? 'Editar tarea' : 'Nueva tarea'}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (title.trim()) save()
        }}
      >
        <input
          className={titleInputClass}
          placeholder="¿Qué hay que hacer?"
          value={title}
          maxLength={80}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus={!task}
          aria-label="Título"
        />

        <FormLabel icon={<CalendarDays size={18} />}>Cuándo</FormLabel>
        <div className="flex flex-wrap gap-1.5">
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
            className={`${inputClass} mt-2.5`}
            value={due ?? ''}
            onChange={(e) => e.target.value && setDue(e.target.value)}
            aria-label="Fecha"
          />
        )}

        {shared && (
          <>
            <FormLabel icon={<UserRound size={18} />}>Quién</FormLabel>
            <PersonPicker members={members} me={me} selected={assignee ? [assignee] : []} onPick={setAssignee} none="Quien sea" onNone={() => setAssignee(null)} />
          </>
        )}

        <FormLabel icon={<RepeatIcon size={18} />}>Se repite</FormLabel>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={!repeat} onClick={() => setRepeat(null)}>
            No
          </Chip>
          {UNITS.map((u) => (
            <Chip key={u.unit} active={repeat?.unit === u.unit} onClick={() => setRepeat({ every: repeat?.every ?? 1, unit: u.unit })}>
              {u.label}
            </Chip>
          ))}
        </div>
        {repeat && unit && (
          <div className="mt-2.5 flex items-center gap-2 px-1 text-[15px] text-muted">
            Cada
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={365}
              value={repeat.every}
              onChange={(e) => setRepeat({ ...repeat, every: Math.min(365, Math.max(1, Number(e.target.value) || 1)) })}
              className="h-11 w-16 rounded-2xl bg-white px-2 text-center text-[16px] font-semibold text-ink"
              aria-label="Cada cuántos"
            />
            {repeat.every === 1 ? unit.one : unit.many}
          </div>
        )}

        {((shared && repeat) || canChangeScope) && (
          <Card className="mt-6 divide-y divide-line">
            {shared && repeat && (
              <div>
                <SwitchRow title="Por turnos" text="Cada vez que se hace, le toca a otra persona." checked={!!rotation} onChange={toggleRotation} />
                {rotation && (
                  <div className="flex flex-wrap gap-1.5 px-4 pb-4">
                    {members.map((m) => {
                      const on = rotation.includes(m.uid)
                      return (
                        <button
                          key={m.uid}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleInRotation(m.uid)}
                          className={`flex h-11 items-center gap-2 rounded-full pr-4 pl-2 text-[14px] font-semibold ${on ? 'bg-sage-100 text-sage' : 'bg-ivory text-muted'}`}
                        >
                          <span className={on ? '' : 'opacity-50'}>
                            <Avatar member={m} size={28} />
                          </span>
                          {m.uid === me ? 'Yo' : m.displayName}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
            {canChangeScope && (
              <SwitchRow title="Solo para mí" text="Nadie más del hogar la verá." checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} />
            )}
          </Card>
        )}

        {task?.lastDoneAt && (
          <p className="mt-4 px-1 text-[14px] text-muted">
            Última vez {agoLabel(task.lastDoneAt)}
            {lastBy ? ` por ${lastBy.uid === me ? 'ti' : lastBy.displayName}` : ''}.
          </p>
        )}

        <Button type="submit" className="mt-6 w-full" disabled={!title.trim()}>
          Guardar tarea
        </Button>
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="mt-1 w-full text-danger"
            onClick={() => (confirmDelete ? (onDelete(), onClose()) : setConfirmDelete(true))}
          >
            <Trash2 size={18} />
            {confirmDelete ? 'Toca otra vez para borrar' : 'Borrar tarea'}
          </Button>
        )}
      </form>
    </Sheet>
  )
}
