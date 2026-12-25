import { CalendarDays, NotebookPen, Repeat as RepeatIcon, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { CalendarEvent, EventInput, EventRepeatUnit, Member, Scope } from '../data/types'
import { addDays } from '../logic/dates'
import { dayKey, dueLabel, fromKey } from '../logic/tasks'
import { Chip, SwitchRow } from './Checkbox'
import { PersonPicker } from './PersonPicker'
import { Sheet } from './Sheet'
import { Button, Card, FormLabel, inputClass, titleInputClass } from './ui'

const REPEATS: { value: EventRepeatUnit | null; label: string }[] = [
  { value: null, label: 'No' },
  { value: 'week', label: 'Semanal' },
  { value: 'month', label: 'Mensual' },
  { value: 'year', label: 'Anual' },
]

const timeClass = 'h-11 min-w-0 flex-1 rounded-2xl bg-ivory px-3 text-center text-[16px] font-medium text-ink'

/** Hoja para crear o editar un plan. Solo el título es obligatorio. */
export function EventEditor({
  onClose,
  event,
  defaults,
  members,
  me,
  showScope,
  onSave,
  onDelete,
}: {
  onClose: () => void
  /** Si viene, se edita; si no, se crea. */
  event?: CalendarEvent
  defaults: { date: string; scope: Scope }
  members: Member[]
  me: string
  showScope: boolean
  onSave: (input: EventInput) => void
  onDelete?: () => void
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
    <Sheet open onClose={onClose} title={event ? 'Editar plan' : 'Nuevo plan'}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (title.trim()) save()
        }}
      >
        <input
          className={titleInputClass}
          placeholder="Dentista, cena, cumple…"
          value={title}
          maxLength={80}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus={!event}
          aria-label="Título"
        />

        <FormLabel icon={<CalendarDays size={18} />}>Cuándo</FormLabel>
        <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5">
          {quickDays.map((k) => (
            <Chip key={k} active={date === k} onClick={() => setDate(k)}>
              {dueLabel(k, today)}
            </Chip>
          ))}
        </div>
        <input
          type="date"
          className={`${inputClass} mt-2.5`}
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          aria-label="Fecha"
        />
        {!quickDays.includes(date) && (
          <p className="mt-1.5 px-1 text-[13px] text-muted">
            {fromKey(date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        )}
        <Card className="mt-2.5">
          <SwitchRow title="Todo el día" checked={allDay} onChange={setAllDay} />
          {!allDay && (
            <div className="flex items-center gap-2 px-4 pb-4 text-[15px] text-muted">
              De
              <input type="time" className={timeClass} value={start} onChange={(e) => e.target.value && setStart(e.target.value)} aria-label="Empieza" />
              a
              <input type="time" className={timeClass} value={end} onChange={(e) => setEnd(e.target.value)} aria-label="Termina (opcional)" />
            </div>
          )}
        </Card>
        {endInvalid && <p className="mt-1.5 px-1 text-[13px] text-danger">La hora de fin va después del inicio; si no, se ignora.</p>}

        {shared && (
          <>
            <FormLabel icon={<UserRound size={18} />}>Quién va</FormLabel>
            <PersonPicker members={members} me={me} selected={who} onPick={toggleWho} none="Todos" onNone={() => setWho([])} />
          </>
        )}

        <FormLabel icon={<RepeatIcon size={18} />}>Se repite</FormLabel>
        <div className="flex flex-wrap gap-1.5">
          {REPEATS.map((r) => (
            <Chip key={r.label} active={repeat === r.value} onClick={() => setRepeat(r.value)}>
              {r.label}
            </Chip>
          ))}
        </div>

        <FormLabel icon={<NotebookPen size={18} />}>Nota</FormLabel>
        <input className={inputClass} placeholder="Dirección, qué llevar…" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} aria-label="Nota (opcional)" />

        {showScope && (!event || event.ownerId === me) && (
          <Card className="mt-6">
            <SwitchRow title="Solo para mí" text="Nadie más del hogar lo verá." checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} />
          </Card>
        )}

        <Button type="submit" className="mt-6 w-full" disabled={!title.trim()}>
          Guardar plan
        </Button>
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="mt-1 w-full text-danger"
            onClick={() => (confirmDelete ? (onDelete(), onClose()) : setConfirmDelete(true))}
          >
            <Trash2 size={18} />
            {confirmDelete ? 'Toca otra vez para borrar' : event?.repeat ? 'Borrar plan (todas las repeticiones)' : 'Borrar plan'}
          </Button>
        )}
      </form>
    </Sheet>
  )
}
