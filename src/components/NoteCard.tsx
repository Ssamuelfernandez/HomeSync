import { Lock, Pin } from 'lucide-react'
import type { Member, Note } from '../data/types'
import { editedLabel, noteColor, splitNote } from '../logic/notes'
import { Avatar } from './Avatar'

/** Una nota del tablero. Toda la tarjeta abre el editor; la chincheta fija o suelta. */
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
  const author = showAuthor && note.scope === 'household' ? members.find((m) => m.uid === note.ownerId) : undefined
  const { title, body } = splitNote(note.text)
  return (
    <div
      className={`relative mb-2.5 break-inside-avoid rounded-[1.25rem] ${note.color === 'plain' ? 'shadow-soft' : ''}`}
      style={{ backgroundColor: noteColor(note.color).bg }}
    >
      <button onClick={onOpen} className="block w-full px-3.5 pt-3.5 pb-3 text-left" aria-label={`Abrir nota: ${note.text.slice(0, 40)}`}>
        {title && <p className="pr-6 text-[15px] leading-[21px] font-semibold break-words">{title}</p>}
        <p
          className={`overflow-hidden text-[15px] leading-[21px] font-medium break-words whitespace-pre-wrap [-webkit-box-orient:vertical] [display:-webkit-box] ${title ? '' : 'pr-6'}`}
          style={{ WebkitLineClamp: clamp }}
        >
          {body}
        </p>
        <div className="mt-3 flex items-center gap-1.5 text-[12px] text-soft">
          {author && <Avatar member={author} size={20} />}
          {note.scope === 'personal' && members.length > 1 && <Lock size={12} aria-label="Solo tuya" />}
          <span>{editedLabel(note.updatedAt)}</span>
        </div>
      </button>
      <button
        onClick={onTogglePin}
        aria-label={note.pinned ? 'Soltar nota' : 'Fijar nota'}
        aria-pressed={note.pinned}
        className={`absolute top-0 right-0 grid size-11 place-items-center rounded-full ${note.pinned ? 'text-ink' : 'text-ink/30'}`}
      >
        <Pin size={16} strokeWidth={2.2} fill={note.pinned ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

/** Tablero a dos columnas, estilo corcho. */
export function NoteGrid({ children }: { children: React.ReactNode }) {
  return <div className="columns-2 gap-2.5">{children}</div>
}
