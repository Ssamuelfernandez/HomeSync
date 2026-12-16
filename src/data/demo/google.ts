/**
 * Google Calendar de mentira para el modo demo: unos calendarios y eventos inventados,
 * y lo que "se copia" se guarda en este navegador. Sirve para ver la interfaz sin Google.
 */
import { addDays, startOfDay, weekOf } from '../../logic/dates'
import { HS_TAG } from '../../logic/googleSync'
import { dayKey } from '../../logic/tasks'
import type { GoogleCalendarService } from '../ports'
import type { GoogleCalendar, GoogleEvent, GoogleEventBody, GoogleStatus, SyncedGoogleEvent } from '../types'

const KEY = 'homesync-demo-google'

interface DemoGoogleState {
  connected: boolean
  /** Por calendario, los eventos copiados desde HomeSync. */
  copied: Record<string, Record<string, GoogleEventBody>>
}

const CALENDARS: GoogleCalendar[] = [
  { id: 'demo@homesync.local', name: 'Personal', color: '#7FA7C9', primary: true, writable: true },
  { id: 'trabajo', name: 'Trabajo', color: '#C9A27F', primary: false, writable: true },
  { id: 'festivos', name: 'Festivos en España', color: '#B39DCC', primary: false, writable: false },
]

function load(): DemoGoogleState {
  try {
    return { connected: false, copied: {}, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { connected: false, copied: {} }
  }
}

const save = (s: DemoGoogleState) => localStorage.setItem(KEY, JSON.stringify(s))
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

/** Eventos inventados alrededor de la semana actual. */
function sampleEvents(): GoogleEvent[] {
  const monday = weekOf(new Date())[0]
  const out: GoogleEvent[] = []
  const cal = (id: string) => CALENDARS.find((c) => c.id === id)!
  const add = (calId: string, offset: number, title: string, start: string | null, end: string | null, days = 1) => {
    const d = dayKey(addDays(monday, offset))
    out.push({
      id: `${calId}/${title}-${offset}`,
      calendarId: calId,
      title,
      date: d,
      endDate: dayKey(addDays(monday, offset + days - 1)),
      start,
      end,
      color: cal(calId).color,
      link: null,
    })
  }
  for (let w = -1; w <= 4; w++) {
    for (const d of [0, 2, 4]) add('trabajo', w * 7 + d, 'Reunión de equipo', '09:30', '10:00')
    add('demo@homesync.local', w * 7 + 1, 'Pádel', '19:00', '20:30')
  }
  add('demo@homesync.local', 3, 'Dentista', '17:15', '18:00')
  add('demo@homesync.local', 12, 'Cena con Marta', '21:00', '23:00')
  add('trabajo', 9, 'Viaje a Valencia', null, null, 2)
  // Festivos fijos del año que toca.
  const today = startOfDay(new Date())
  for (const [m, d, title] of [
    [11, 25, 'Navidad'],
    [0, 1, 'Año Nuevo'],
    [0, 6, 'Reyes'],
  ] as const) {
    for (const y of [today.getFullYear(), today.getFullYear() + 1]) {
      const key = dayKey(new Date(y, m, d))
      out.push({ id: `festivos/${key}`, calendarId: 'festivos', title, date: key, endDate: key, start: null, end: null, color: cal('festivos').color, link: null })
    }
  }
  return out
}

export class DemoGoogleCalendarService implements GoogleCalendarService {
  private listeners = new Set<(s: GoogleStatus) => void>()
  private connecting = false

  private status(): GoogleStatus {
    if (this.connecting) return 'connecting'
    return load().connected ? 'connected' : 'disconnected'
  }

  private emit() {
    const s = this.status()
    this.listeners.forEach((l) => l(s))
  }

  onStatusChanged(cb: (s: GoogleStatus) => void) {
    this.listeners.add(cb)
    queueMicrotask(() => cb(this.status()))
    return () => {
      this.listeners.delete(cb)
    }
  }

  async connect() {
    this.connecting = true
    this.emit()
    await delay(500)
    save({ ...load(), connected: true })
    this.connecting = false
    this.emit()
  }

  async disconnect() {
    save({ ...load(), connected: false })
    this.emit()
  }

  async listCalendars() {
    await delay()
    return CALENDARS
  }

  async listEvents(calendars: GoogleCalendar[], from: string, to: string) {
    await delay()
    const ids = new Set(calendars.map((c) => c.id))
    return sampleEvents().filter((e) => ids.has(e.calendarId) && e.endDate >= from && e.date <= to)
  }

  async listSynced(calendarId: string, householdId: string): Promise<SyncedGoogleEvent[]> {
    await delay()
    return Object.values(load().copied[calendarId] ?? {})
      .filter((b) => b.extendedProperties.private[HS_TAG] === householdId)
      .map((b) => ({ id: b.id, hash: b.extendedProperties.private.hsHash, owner: b.extendedProperties.private.hsOwner }))
  }

  async putEvent(calendarId: string, body: GoogleEventBody) {
    await delay(40)
    const s = load()
    s.copied[calendarId] = { ...s.copied[calendarId], [body.id]: body }
    save(s)
  }

  async deleteEvent(calendarId: string, eventId: string) {
    await delay(40)
    const s = load()
    delete s.copied[calendarId]?.[eventId]
    save(s)
  }
}
