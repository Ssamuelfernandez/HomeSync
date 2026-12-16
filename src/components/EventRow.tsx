import { Lock, Repeat2 } from 'lucide-react'
import type { CalendarEvent, Member } from '../data/types'
import { eventColors, timeLabel } from '../logic/events'
import { Avatar } from './Avatar'

const REPEAT_LABEL = { week: 'Cada semana', month: 'Cada mes', year: 'Cada año' } as const

/** Un evento en la agenda: barra con el color de quien va, hora, título y avatares. */
export function EventRow({ event, members, me, onOpen }: { event: CalendarEvent; members: Member[]; me: string; onOpen: () => void }) {
  const colors = eventColors(event, members)
  const people = event.who.map((uid) => members.find((m) => m.uid === uid)).filter((m): m is Member => !!m)
  const bar = colors.length > 1 ? `linear-gradient(${colors.join(', ')})` : colors[0]
  const meta: React.ReactNode[] = [<span key="t">{timeLabel(event)}</span>]
  if (event.repeat)
    meta.push(
      <span key="r" className="inline-flex items-center gap-1">
        <Repeat2 size={13} />
        {REPEAT_LABEL[event.repeat]}
      </span>,
    )
  if (event.scope === 'personal')
    meta.push(
      <span key="p" className="inline-flex items-center gap-1">
        <Lock size={12} />
        Solo tú
      </span>,
    )

  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 px-3 py-2.5 text-left">
      <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: bar }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{event.title}</span>
        <span className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted [&>span:not(:last-child)]:after:ml-2 [&>span:not(:last-child)]:after:content-['·']">
          {meta}
        </span>
        {event.note && <span className="block truncate text-[12.5px] text-muted">{event.note}</span>}
      </span>
      {people.length > 0 && event.scope === 'household' && (
        <span className="flex shrink-0 -space-x-2">
          {people.slice(0, 3).map((m) => (
            <span key={m.uid} className="rounded-full ring-2 ring-white" title={m.uid === me ? 'Tú' : m.displayName}>
              <Avatar member={m} size={26} />
            </span>
          ))}
        </span>
      )}
    </button>
  )
}
