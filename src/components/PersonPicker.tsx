import { Hand, Users } from 'lucide-react'
import type { Member } from '../data/types'
import { Avatar } from './Avatar'

/** Elegir a una o varias personas del hogar por su avatar. La última opción es no elegir a nadie. */
export function PersonPicker({
  members,
  me,
  selected,
  onPick,
  none,
  onNone,
}: {
  members: Member[]
  me: string
  selected: string[]
  onPick: (uid: string) => void
  /** Texto de la opción sin persona: "Quien sea", "Todos"… */
  none: string
  onNone: () => void
}) {
  const option = (key: string, label: string, active: boolean, onClick: () => void, face: React.ReactNode) => (
    <button
      key={key}
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`flex w-[68px] shrink-0 flex-col items-center gap-1 text-[13px] leading-[17px] ${active ? 'font-semibold' : 'font-medium'}`}
    >
      <span className={`rounded-full border-[2.5px] p-[3px] ${active ? 'border-sage' : 'border-transparent'}`}>{face}</span>
      <span className="w-full truncate text-center">{label}</span>
    </button>
  )
  const NoneIcon = none === 'Todos' ? Users : Hand
  return (
    <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-4">
      {members.map((m) => option(m.uid, m.uid === me ? 'Yo' : m.displayName, selected.includes(m.uid), () => onPick(m.uid), <Avatar member={m} size={46} />))}
      {option(
        'none',
        none,
        selected.length === 0,
        onNone,
        <span className="grid size-[46px] place-items-center rounded-full bg-white text-muted">
          <NoneIcon size={21} strokeWidth={1.9} />
        </span>,
      )}
    </div>
  )
}
