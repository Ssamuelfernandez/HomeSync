import { Check, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Note, NoteColor, NoteInput, Scope } from '../data/types'
import { NOTE_COLORS, NOTE_MAX, noteColor } from '../logic/notes'
import { SwitchRow } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, Card } from './ui'

/** Hoja para escribir o editar una nota. Solo el texto es obligatorio. */
export function NoteEditor({
  onClose,
  note,
  defaults,
  showScope,
  me,
  onSave,
  onDelete,
}: {
  onClose: () => void
  /** Si viene, se edita; si no, se crea. */
  note?: Note
  defaults: { scope: Scope; pinned: boolean }
  showScope: boolean
  me: string
  onSave: (input: NoteInput) => void
  onDelete?: () => void
}) {
  const [text, setText] = useState(note?.text ?? '')
  const [color, setColor] = useState<NoteColor>(note?.color ?? 'plain')
  const [pinned, setPinned] = useState(note?.pinned ?? defaults.pinned)
  const [scope, setScope] = useState<Scope>(note?.scope ?? defaults.scope)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const c = noteColor(color)

  return (
    <Sheet open onClose={onClose} title={note ? 'Editar nota' : 'Nueva nota'}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          onSave({ text: text.trim(), color, pinned, scope })
          onClose()
        }}
      >
        <textarea
          className="block min-h-40 w-full resize-none rounded-[1.25rem] px-4 py-3.5 text-[16px] leading-6 shadow-soft placeholder:text-muted"
          style={{ backgroundColor: c.bg }}
          placeholder="Contraseña del wifi, teléfono del fontanero…"
          value={text}
          maxLength={NOTE_MAX}
          rows={6}
          onChange={(e) => setText(e.target.value)}
          autoFocus={!note}
          aria-label="Texto de la nota"
        />
        {text.length > NOTE_MAX - 80 && <p className="mt-1 px-1 text-right text-[13px] text-muted">{NOTE_MAX - text.length}</p>}

        <div className="mt-3 flex items-center justify-between px-1" role="radiogroup" aria-label="Color">
          {NOTE_COLORS.map((o) => {
            const active = color === o.value
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={o.label}
                onClick={() => setColor(o.value)}
                className={`grid size-11 place-items-center rounded-full border-[2.5px] ${active ? 'border-sage' : 'border-transparent'}`}
              >
                <span className="grid size-8 place-items-center rounded-full text-sage" style={{ backgroundColor: o.bg, boxShadow: `inset 0 0 0 1px ${o.ring}` }}>
                  {active && <Check size={16} strokeWidth={2.6} />}
                </span>
              </button>
            )
          })}
        </div>

        <Card className="mt-4 divide-y divide-line">
          <SwitchRow title="Fijar" text="Sale arriba del tablero y también en Hoy." checked={pinned} onChange={setPinned} />
          {showScope && (!note || note.ownerId === me) && (
            <SwitchRow title="Solo para mí" text="Nadie más del hogar la verá." checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} />
          )}
        </Card>

        <Button type="submit" className="mt-6 w-full" disabled={!text.trim()}>
          Guardar nota
        </Button>
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="mt-1 w-full text-danger"
            onClick={() => (confirmDelete ? (onDelete(), onClose()) : setConfirmDelete(true))}
          >
            <Trash2 size={18} />
            {confirmDelete ? 'Toca otra vez para borrar' : 'Borrar nota'}
          </Button>
        )}
      </form>
    </Sheet>
  )
}
