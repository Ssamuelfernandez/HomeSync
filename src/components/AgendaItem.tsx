import { ExternalLink } from 'lucide-react'
import type { GoogleCalendar, Member } from '../data/types'
import { type AgendaEntry, entryDetail } from '../logic/agenda'
import { AvatarStack } from './Avatar'
import { KindTile } from './KindTile'

/**
 * Un plan o una comida: icono de su clase, título, detalle y quién.
 * Los eventos de Google son de solo lectura: se abren en Google Calendar.
 */
export function AgendaItem({
  entry,
  withTime,
  members,
  me,
  calendars,
  onOpen,
}: {
  entry: AgendaEntry
  /** Incluir la hora en el detalle (si no se ve ya al lado). */
  withTime: boolean
  members: Member[]
  me: string
  calendars?: GoogleCalendar[]
  onOpen: () => void
}) {
  const detail = entryDetail(entry, { withTime, members, me, calendars })
  const title = entry.kind === 'meal' ? (entry.meal?.dish ?? '') : entry.event.title
  const note = entry.kind === 'homesync' ? entry.event.note : ''
  const uids = entry.kind === 'meal' ? [entry.meal?.cook] : entry.kind === 'homesync' && entry.event.scope === 'household' ? entry.event.who : []
  const people = members.filter((m) => uids.includes(m.uid))
  const link = entry.kind === 'google' ? entry.event.link : null

  const content = (
    <>
      <KindTile kind={entry.kind === 'meal' ? 'meal' : 'plan'} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[16px] leading-[21px] font-medium">{title}</span>
        {detail && <span className="block truncate text-[13px] leading-[18px] text-muted">{detail}</span>}
        {note && <span className="block truncate text-[13px] leading-[18px] text-muted">{note}</span>}
      </span>
      {people.length > 0 && <AvatarStack members={people} />}
      {link && <ExternalLink size={16} className="shrink-0 text-faint" />}
    </>
  )
  const cls = 'flex min-h-[62px] w-full items-center gap-3 py-2.5 pr-3.5 pl-3 text-left'
  if (entry.kind !== 'google')
    return (
      <button onClick={onOpen} className={cls}>
        {content}
      </button>
    )
  return link ? (
    <a href={link} target="_blank" rel="noreferrer" className={cls} aria-label={`${title}, abrir en Google Calendar`}>
      {content}
    </a>
  ) : (
    <div className={cls}>{content}</div>
  )
}
