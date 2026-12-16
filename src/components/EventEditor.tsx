import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { CalendarEvent, EventInput, EventRepeatUnit, Member, Scope } from '../data/types'
import { addDays } from '../logic/dates'
import { dayKey, dueLabel, fromKey } from '../logic/tasks'
import { Avatar } from './Avatar'
import { Chip, Switch } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, inputClass } from './ui'

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 mb-2 px-1 text-[13px] font-medium text-muted">{children}</p>
}

const REPEATS: { value: EventRepeatUnit | null; label: string }[] = [
  { value: null, label: 'No' },
  { value: 'week', label: 'Cada semana' },
  { value: 'month', label: 'Cada mes' },
  { value: 'year', label: 'Cada año' },
]

/** Hoja para crear o editar un evento. Solo el título es obligatorio. */
export function EventEditor({
  open,
  onClose,
  event,
  defaults,
  members,
  me,
  showScope,
  onSave,
  onDelete,
}: {
  open: boolean
  onClose: () => void
  event?: CalendarEvent | null
  defaults: { date: string; scope: Scope }
  members: Member[]
  me: string
  showScope: boolean
  onSave: (input: EventInput) => void
  onDelete?: () => void
}) {
  if (!open) return null
  return (
    <Sheet open onClose={onClose} title={event ? 'Editar evento' : 'Nuevo evento'}>
      <EditorBody key={event?.id ?? 'new'} {...{ event, defaults, members, me, showScope, onSave, onDelete, onClose }} />
    </Sheet>
  )
}

function EditorBody({
  event,
  defaults,
  members,
  me,
  showScope,
  onSave,
  onDelete,
  onClose,
}: {
  event?: CalendarEvent | null
  defaults: { date: string; scope: Scope }
  members: Member[]
  me: string
  showScope: boolean
  onSave: (input: EventInput) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [now] = useState(() => new Date())
  const today = dayKey(now)
  const [title, setTitle] = useState(event?.title ?? '')
  const [date, setDate] = useState(event?.date ?? defaults.date)
  const [allDay, setAllDay] = useState(!event?.start)
  const [start, setStart] = useState(event?.start ?? '10:00')
  const [end, setEnd] = useState(event?.end ?? '')
  const [who, setWho] = useState<string[]>(event?.who ?? [])
  const [repeat, setRepeat] = useState<EventRepeatUnit | null>(event?.repeat ?? null)
  const [note, setNote] = useState(event?.note ?? '')
  const [scope, setScope] = useState<Scope>(event?.scope ?? defaults.scope)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const shared = scope === 'household' && members.length > 1
  const quickDays = [0, 1, 2, 3, 4, 5, 6].map((n) => dayKey(addDays(now, n)))
  const endInvalid = !allDay && end !== '' && end <= start

  const toggleWho = (uid: string) =>
    setWho((cur) => (cur.includes(uid) ? cur.filter((u) => u !== uid) : members.map((m) => m.uid).filter((u) => u === uid || cur.includes(u))))

  const save = () => {
    onSave({
      title: title.trim(),
      scope,
      date,
      start: allDay ? null : start,
      end: allDay || !end || endInvalid ? null : end,
      who: scope === 'household' ? who : [],
      repeat,
      note: note.trim(),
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
        placeholder="Dentista, cena con amigos, cumple…"
        value={title}
        maxLength={80}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus={!event}
        aria-label="Título"
      />

      <Label>Día</Label>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {quickDays.map((k) => (
          <Chip key={k} active={date === k} onClick={() => setDate(k)}>
            {dueLabel(k, today)}
          </Chip>
        ))}
      </div>
      <input
        type="date"
        className={`${inputClass} mt-2`}
        value={date}
        onChange={(e) => e.target.value && setDate(e.target.value)}
        aria-label="Fecha"
      />
      {!quickDays.includes(date) && (
        <p className="mt-1 px-1 text-[12.5px] text-muted">
          {fromKey(date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
        <p className="min-w-0 flex-1 text-[15px] font-medium">Todo el día</p>
        <Switch checked={allDay} onChange={setAllDay} label="Todo el día" />
      </div>
      {!allDay && (
        <div className="mt-2 flex items-center gap-2">
          <input type="time" className={inputClass} value={start} onChange={(e) => e.target.value && setStart(e.target.value)} aria-label="Empieza" />
          <span className="text-muted">–</span>
          <input type="time" className={inputClass} value={end} onChange={(e) => setEnd(e.target.value)} aria-label="Termina (opcional)" />
        </div>
      )}
      {endInvalid && <p className="mt-1 px-1 text-[12.5px] text-danger">La hora de fin va después del inicio; si no, se ignora.</p>}

      {shared && (
        <>
          <Label>Quién va</Label>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            <Chip active={who.length === 0} onClick={() => setWho([])}>
              Todos
            </Chip>
            {members.map((m) => (
              <Chip key={m.uid} active={who.includes(m.uid)} onClick={() => toggleWho(m.uid)}>
                <Avatar member={m} size={22} />
                {m.uid === me ? 'Yo' : m.displayName}
              </Chip>
            ))}
          </div>
        </>
      )}

      <Label>Repetir</Label>
      <div className="flex flex-wrap gap-2">
        {REPEATS.map((r) => (
          <Chip key={r.label} active={repeat === r.value} onClick={() => setRepeat(r.value)}>
            {r.label}
          </Chip>
        ))}
      </div>

      <Label>Nota</Label>
      <input className={inputClass} placeholder="Opcional: dirección, qué llevar…" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} aria-label="Nota" />

      {showScope && (!event || event.ownerId === me) && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium">Solo para mí</p>
            <p className="text-[12.5px] text-muted">Nadie más del hogar lo verá.</p>
          </div>
          <Switch checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} label="Solo para mí" />
        </div>
      )}

      <Button type="submit" className="mt-5 w-full" disabled={!title.trim()}>
        {event ? 'Guardar' : 'Añadir evento'}
      </Button>
      {event && onDelete && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full text-danger"
          onClick={() => (confirmDelete ? (onDelete(), onClose()) : setConfirmDelete(true))}
        >
          <Trash2 size={17} />
          {confirmDelete ? 'Toca otra vez para borrar' : event.repeat ? 'Borrar evento (todas las repeticiones)' : 'Borrar evento'}
        </Button>
      )}
    </form>
  )
}
