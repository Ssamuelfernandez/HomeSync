/**
 * Lógica pura de Google Calendar: convertir eventos de HomeSync al formato de Google,
 * decidir qué crear, cambiar o borrar, y leer los eventos de Google para mostrarlos.
 */
import type { CalendarEvent, GoogleEvent, GoogleEventBody, Member, SyncedGoogleEvent } from '../data/types'
import { addDays } from './dates'
import type { DayIndicator } from './events'
import { dayKey, fromKey } from './tasks'

/** Marca que llevan en Google los eventos copiados por HomeSync (con el id del hogar). */
export const HS_TAG = 'homesync'
const HS_HASH = 'hsHash'
const HS_OWNER = 'hsOwner'

/**
 * Id fijo en Google para un evento de HomeSync. Google solo admite letras a-v y cifras,
 * así que se pasa el id a hexadecimal. Con un id fijo, copiar dos veces no duplica nada.
 */
export function googleEventId(eventId: string): string {
  let hex = ''
  for (const b of new TextEncoder().encode(eventId)) hex += b.toString(16).padStart(2, '0')
  return `hs${hex}`
}

/** Huella corta y estable de un texto (FNV-1a de 32 bits). */
export function hashOf(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

/** Suma minutos a un día y hora; devuelve el día y la hora resultantes. */
function shiftTime(date: string, time: string, minutes: number): { date: string; time: string } {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + minutes
  const days = Math.floor(total / 1440)
  const rest = ((total % 1440) + 1440) % 1440
  const hh = String(Math.floor(rest / 60)).padStart(2, '0')
  const mm = String(rest % 60).padStart(2, '0')
  return { date: dayKey(addDays(fromKey(date), days)), time: `${hh}:${mm}` }
}

/**
 * Regla de repetición en formato iCalendar, con el mismo criterio que HomeSync:
 * si el mes no tiene ese día (31, 29 de febrero), cae el último del mes.
 */
export function recurrenceFor(ev: Pick<CalendarEvent, 'date' | 'repeat'>): string[] | undefined {
  if (!ev.repeat) return undefined
  if (ev.repeat === 'week') return ['RRULE:FREQ=WEEKLY']
  const d = fromKey(ev.date)
  const day = d.getDate()
  // "El día N o, si no existe, el último": de los días 28..N que tenga el mes, el último.
  const byDay = day > 28 ? `BYMONTHDAY=${Array.from({ length: day - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1` : `BYMONTHDAY=${day}`
  if (ev.repeat === 'month') return [`RRULE:FREQ=MONTHLY;${byDay}`]
  return [`RRULE:FREQ=YEARLY;BYMONTH=${d.getMonth() + 1};${byDay}`]
}

/** Texto de la descripción: la nota, quién va y de dónde viene. */
function descriptionFor(ev: CalendarEvent, members: Member[]): string {
  const lines: string[] = []
  if (ev.note) lines.push(ev.note)
  const names = ev.who.map((uid) => members.find((m) => m.uid === uid)?.displayName).filter(Boolean)
  if (ev.scope === 'household') lines.push(names.length ? `Van: ${names.join(', ')}` : 'Todo el hogar')
  lines.push('Creado en HomeSync. Para cambiarlo, edítalo en HomeSync.')
  return lines.join('\n')
}

/** Convierte un evento de HomeSync en el cuerpo que se envía a Google. */
export function toGoogleBody(ev: CalendarEvent, householdId: string, members: Member[], timeZone: string): GoogleEventBody {
  let start: GoogleEventBody['start']
  let end: GoogleEventBody['end']
  if (!ev.start) {
    // Todo el día: Google usa el día siguiente como fin (no incluido).
    start = { date: ev.date }
    end = { date: dayKey(addDays(fromKey(ev.date), 1)) }
  } else {
    // Sin hora de fin: una hora. Si el fin es antes que el inicio, acaba al día siguiente.
    const to = !ev.end
      ? shiftTime(ev.date, ev.start, 60)
      : ev.end > ev.start
        ? { date: ev.date, time: ev.end }
        : { date: dayKey(addDays(fromKey(ev.date), 1)), time: ev.end }
    start = { dateTime: `${ev.date}T${ev.start}:00`, timeZone }
    end = { dateTime: `${to.date}T${to.time}:00`, timeZone }
  }
  const content = {
    id: googleEventId(ev.id),
    status: 'confirmed' as const,
    summary: ev.title,
    description: descriptionFor(ev, members),
    start,
    end,
    ...(ev.repeat ? { recurrence: recurrenceFor(ev) } : {}),
  }
  const owner = ev.scope === 'household' ? 'household' : ev.ownerId
  return {
    ...content,
    extendedProperties: { private: { [HS_TAG]: householdId, [HS_HASH]: hashOf(JSON.stringify(content)), [HS_OWNER]: owner } },
  }
}

/** Qué eventos copia un usuario: los del hogar y, si quiere, sus personales. */
export function eventsToSync(events: CalendarEvent[], me: string, includePersonal: boolean): CalendarEvent[] {
  return events.filter((e) => e.scope === 'household' || (includePersonal && e.scope === 'personal' && e.ownerId === me))
}

export interface SyncPlan {
  insert: GoogleEventBody[]
  update: GoogleEventBody[]
  remove: string[]
}

/**
 * Compara lo que hay en HomeSync con lo que ya se copió a Google.
 * Solo borra lo que gestiona este usuario: los eventos del hogar y sus personales.
 * Así, si varios miembros copian al mismo calendario, no se borran lo personal entre ellos.
 */
export function planSync(local: GoogleEventBody[], remote: SyncedGoogleEvent[], me: string): SyncPlan {
  const remoteById = new Map(remote.map((r) => [r.id, r]))
  const localIds = new Set(local.map((b) => b.id))
  const plan: SyncPlan = { insert: [], update: [], remove: [] }
  for (const body of local) {
    const r = remoteById.get(body.id)
    if (!r) plan.insert.push(body)
    else if (r.hash !== body.extendedProperties.private[HS_HASH]) plan.update.push(body)
  }
  for (const r of remote) {
    const mine = r.owner === 'household' || r.owner === me
    if (mine && !localIds.has(r.id)) plan.remove.push(r.id)
  }
  return plan
}

/* ---------- Leer de Google ---------- */

/** Lo que nos interesa de un evento de la API de Google. */
export interface GoogleApiEvent {
  id: string
  status?: string
  summary?: string
  htmlLink?: string
  start?: { date?: string; dateTime?: string }
  end?: { date?: string; dateTime?: string }
  extendedProperties?: { private?: Record<string, string> }
}

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** Convierte un evento de Google en uno para mostrar. null si está cancelado o lo copió HomeSync. */
export function fromGoogleApi(raw: GoogleApiEvent, calendarId: string, color: string): GoogleEvent | null {
  if (raw.status === 'cancelled' || raw.extendedProperties?.private?.[HS_TAG]) return null
  const base = { id: `${calendarId}/${raw.id}`, calendarId, title: raw.summary?.trim() || '(Sin título)', color, link: raw.htmlLink ?? null }
  if (raw.start?.date) {
    const endExclusive = raw.end?.date ?? dayKey(addDays(fromKey(raw.start.date), 1))
    const last = dayKey(addDays(fromKey(endExclusive), -1))
    return { ...base, date: raw.start.date, endDate: last < raw.start.date ? raw.start.date : last, start: null, end: null }
  }
  if (!raw.start?.dateTime) return null
  const s = new Date(raw.start.dateTime)
  const e = raw.end?.dateTime ? new Date(raw.end.dateTime) : s
  // Si acaba justo a medianoche, el último día es el anterior.
  const lastDay = e > s && hhmm(e) === '00:00' ? addDays(e, -1) : e
  return { ...base, date: dayKey(s), endDate: dayKey(lastDay < s ? s : lastDay), start: hhmm(s), end: hhmm(e) }
}

/** Eventos de Google de un día: primero los de todo el día, luego por hora. */
export function googleEventsForDay(events: GoogleEvent[], key: string): GoogleEvent[] {
  return events
    .filter((e) => e.date <= key && key <= e.endDate)
    .map((e) => (e.date === key || !e.start ? e : { ...e, start: null, end: null }))
    .sort((a, b) => (a.start ?? '').localeCompare(b.start ?? '') || a.title.localeCompare(b.title, 'es'))
}

/** Añade a los indicadores de las píldoras un punto por cada evento de Google (después de los de HomeSync). */
export function withGoogleDots(indicators: Record<string, DayIndicator>, events: GoogleEvent[], days: Date[]): Record<string, DayIndicator> {
  if (!events.length) return indicators
  const out = { ...indicators }
  for (const d of days) {
    const key = dayKey(d)
    const colors = googleEventsForDay(events, key).map((e) => e.color)
    if (!colors.length) continue
    const cur = out[key] ?? { colors: [], tasks: 0 }
    out[key] = { ...cur, colors: [...cur.colors, ...colors] }
  }
  return out
}

export type DayPlan = { kind: 'homesync'; event: CalendarEvent } | { kind: 'google'; event: GoogleEvent }

/** Junta los planes de HomeSync y los de Google de un día, en orden: todo el día primero y luego por hora. */
export function mergePlans(events: CalendarEvent[], google: GoogleEvent[]): DayPlan[] {
  const all: DayPlan[] = [...events.map((event) => ({ kind: 'homesync' as const, event })), ...google.map((event) => ({ kind: 'google' as const, event }))]
  // sort es estable: a la misma hora, primero lo de HomeSync.
  return all.sort((a, b) => (a.event.start ?? '').localeCompare(b.event.start ?? ''))
}
