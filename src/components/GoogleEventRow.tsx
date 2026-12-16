import { ExternalLink } from 'lucide-react'
import type { GoogleCalendar, GoogleEvent } from '../data/types'
import { timeLabel } from '../logic/events'

/** Un evento de Google en la agenda. Es de solo lectura: se cambia en Google Calendar. */
export function GoogleEventRow({ event, calendars }: { event: GoogleEvent; calendars: GoogleCalendar[] }) {
  const cal = calendars.find((c) => c.id === event.calendarId)
  const content = (
    <>
      <span className="h-10 w-1.5 shrink-0 rounded-full opacity-80" style={{ background: event.color }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{event.title}</span>
        <span className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted [&>span:not(:last-child)]:after:ml-2 [&>span:not(:last-child)]:after:content-['·']">
          <span>{timeLabel(event)}</span>
          <span>Google{cal ? ` · ${cal.name}` : ''}</span>
        </span>
      </span>
      {event.link && <ExternalLink size={15} className="shrink-0 text-muted" />}
    </>
  )
  const cls = 'flex w-full items-center gap-3 px-3 py-2.5 text-left'
  return event.link ? (
    <a href={event.link} target="_blank" rel="noreferrer" className={cls} aria-label={`${event.title}, abrir en Google Calendar`}>
      {content}
    </a>
  ) : (
    <div className={cls}>{content}</div>
  )
}
