import { Lock, Pin } from 'lucide-react'
import type { Member, Note } from '../data/types'
import { editedLabel, noteColor } from '../logic/notes'
import { Avatar } from './Avatar'

/** Una nota del tablero. Toda la tarjeta abre el editor; el chincheta fija o suelta. */
export function NoteCard({
  note,
  members,
  showAuthor,
  onOpen,
  onTogglePin,
  clamp = 10,
}: {
  note: Note
  members: Member[]
  showAuthor: boolean
  onOpen: () => void
  onTogglePin: () => void
  clamp?: number
}) {
  const c = noteColor(note.color)
  const author = showAuthor && note.scope === 'household' ? members.find((m) => m.uid === note.ownerId) : undefined
  return (
    <div
      className="relative mb-2.5 break-inside-avoid rounded-[1.25rem] shadow-soft"
      style={{ backgroundColor: c.bg, boxShadow: `inset 0 0 0 1px ${c.ring}55` }}
    >
      <button onClick={onOpen} className="block w-full p-3.5 pr-9 text-left" aria-label={`Abrir nota: ${note.text.slice(0, 40)}`}>
        <p className="text-[15px] leading-snug break-words whitespace-pre-wrap" style={{ display: '-webkit-box', WebkitLineClamp: clamp, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {note.text}
        </p>
        <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-muted">
          {author && <Avatar member={author} size={18} />}
          {note.scope === 'personal' && <Lock size={12} aria-label="Solo tuya" />}
          <span>{editedLabel(note.updatedAt)}</span>
        </div>
      </button>
      <button
        onClick={onTogglePin}
        aria-label={note.pinned ? 'Soltar nota' : 'Fijar nota'}
        aria-pressed={note.pinned}
        className={`absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full ${note.pinned ? 'text-ink' : 'text-ink/25'}`}
      >
        <Pin size={16} strokeWidth={2} fill={note.pinned ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

/** Tablero a dos columnas, estilo corcho. */
export function NoteGrid({ children }: { children: React.ReactNode }) {
  return <div className="columns-2 gap-2.5">{children}</div>
}
