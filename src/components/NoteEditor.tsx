import { Check, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Note, NoteColor, NoteInput, Scope } from '../data/types'
import { NOTE_COLORS, NOTE_MAX, noteColor } from '../logic/notes'
import { Switch } from './Checkbox'
import { Sheet } from './Sheet'
import { Button } from './ui'

/** Hoja para escribir o editar una nota. Solo el texto es obligatorio. */
export function NoteEditor({
  open,
  onClose,
  note,
  defaults,
  showScope,
  me,
  onSave,
  onDelete,
}: {
  open: boolean
  onClose: () => void
  note?: Note | null
  defaults: { scope: Scope; pinned?: boolean }
  showScope: boolean
  me: string
  onSave: (input: NoteInput) => void
  onDelete?: () => void
}) {
  if (!open) return null
  return (
    <Sheet open onClose={onClose} title={note ? 'Nota' : 'Nueva nota'}>
      <Body key={note?.id ?? 'new'} {...{ note, defaults, showScope: showScope && (!note || note.ownerId === me), onSave, onDelete, onClose }} />
    </Sheet>
  )
}

function Body({
  note,
  defaults,
  showScope,
  onSave,
  onDelete,
  onClose,
}: {
  note?: Note | null
  defaults: { scope: Scope; pinned?: boolean }
  showScope: boolean
  onSave: (input: NoteInput) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [text, setText] = useState(note?.text ?? '')
  const [color, setColor] = useState<NoteColor>(note?.color ?? 'plain')
  const [pinned, setPinned] = useState(note?.pinned ?? defaults.pinned ?? false)
  const [scope, setScope] = useState<Scope>(note?.scope ?? defaults.scope)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const c = noteColor(color)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!text.trim()) return
        onSave({ text: text.trim(), color, pinned, scope })
        onClose()
      }}
    >
      <textarea
        className="block min-h-36 w-full resize-none rounded-2xl border px-4 py-3 text-[15px] leading-snug placeholder:text-muted/70 focus:outline-none"
        style={{ backgroundColor: c.bg, borderColor: c.ring }}
        placeholder="Contraseña del wifi, teléfono del fontanero, que viene el técnico el lunes…"
        value={text}
        maxLength={NOTE_MAX}
        rows={5}
        onChange={(e) => setText(e.target.value)}
        autoFocus={!note}
        aria-label="Texto de la nota"
      />
      {text.length > NOTE_MAX - 80 && <p className="mt-1 px-1 text-right text-[12px] text-muted">{NOTE_MAX - text.length}</p>}

      <div className="mt-4 flex items-center gap-2.5 px-1" role="radiogroup" aria-label="Color">
        {NOTE_COLORS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={color === o.value}
            aria-label={o.label}
            onClick={() => setColor(o.value)}
            className="grid size-8 place-items-center rounded-full"
            style={{ backgroundColor: o.bg, boxShadow: `inset 0 0 0 ${color === o.value ? 2 : 1}px ${color === o.value ? '#1f1f1d' : o.ring}` }}
          >
            {color === o.value && <Check size={15} strokeWidth={2.5} />}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium">Fijar</p>
            <p className="text-[12.5px] text-muted">Sale arriba del tablero y en Hoy.</p>
          </div>
          <Switch checked={pinned} onChange={setPinned} label="Fijar" />
        </div>
        {showScope && (
          <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">Solo para mí</p>
              <p className="text-[12.5px] text-muted">Nadie más del hogar la verá.</p>
            </div>
            <Switch checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} label="Solo para mí" />
          </div>
        )}
      </div>

      <Button type="submit" className="mt-5 w-full" disabled={!text.trim()}>
        {note ? 'Guardar' : 'Guardar nota'}
      </Button>
      {note && onDelete && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full text-danger"
          onClick={() => (confirmDelete ? (onDelete(), onClose()) : setConfirmDelete(true))}
        >
          <Trash2 size={17} />
          {confirmDelete ? 'Toca otra vez para borrar' : 'Borrar nota'}
        </Button>
      )}
    </form>
  )
}
