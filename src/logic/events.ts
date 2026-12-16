/** Lógica pura del calendario: cuándo cae un evento, qué se ve y con qué color. */
import type { CalendarEvent, Member, Scope, Task } from '../data/types'
import { dayKey, fromKey, pendingCountByDay } from './tasks'

/** Verde del hogar, para lo que es de todos. */
export const HOUSEHOLD_COLOR = '#A7B8A7'

const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate()

/** ¿Cae el evento en el día `key`? Las repeticiones cuentan desde su fecha. */
export function occursOn(ev: Pick<CalendarEvent, 'date' | 'repeat'>, key: string): boolean {
  if (key === ev.date) return true
  if (!ev.repeat || key < ev.date) return false
  const a = fromKey(ev.date)
  const b = fromKey(key)
  if (ev.repeat === 'week') {
    const days = Math.round((b.getTime() - a.getTime()) / 864e5)
    return days % 7 === 0
  }
  // Mes y año: mismo día; si ese mes no lo tiene (31, 29 de febrero), el último del mes.
  if (ev.repeat === 'year' && b.getMonth() !== a.getMonth()) return false
  const day = Math.min(a.getDate(), daysInMonth(b.getFullYear(), b.getMonth()))
  return b.getDate() === day
}

/**
 * Filtra según el selector Hogar · Mío.
 * - Hogar: lo del hogar.
 * - Mío: lo personal mío y lo del hogar al que voy yo.
 * Si el selector está oculto (vives solo), se ve todo.
 */
export function eventsInScope(events: CalendarEvent[], scope: Scope, me: string, showToggle: boolean): CalendarEvent[] {
  if (!showToggle) return events.filter((e) => e.scope === 'household' || e.ownerId === me)
  if (scope === 'household') return events.filter((e) => e.scope === 'household')
  return events.filter((e) => (e.scope === 'personal' && e.ownerId === me) || (e.scope === 'household' && e.who.includes(me)))
}

/** Eventos de un día: primero los de todo el día, luego por hora. */
export function eventsForDay(events: CalendarEvent[], key: string): CalendarEvent[] {
  return events
    .filter((e) => occursOn(e, key))
    .sort((a, b) => (a.start ?? '').localeCompare(b.start ?? '') || a.title.localeCompare(b.title, 'es'))
}

/** Colores de un evento: el de cada persona que va, el del dueño si es personal o el del hogar si es de todos. */
export function eventColors(ev: CalendarEvent, members: Member[]): string[] {
  const colorOf = (uid: string) => members.find((m) => m.uid === uid)?.color
  if (ev.scope === 'personal') return [colorOf(ev.ownerId) ?? HOUSEHOLD_COLOR]
  const colors = ev.who.map(colorOf).filter((c): c is string => !!c)
  return colors.length ? colors : [HOUSEHOLD_COLOR]
}

export function timeLabel(ev: Pick<CalendarEvent, 'start' | 'end'>): string {
  if (!ev.start) return 'Todo el día'
  return ev.end ? `${ev.start} – ${ev.end}` : ev.start
}

export interface DayIndicator {
  /** Un color por evento (como mucho los primeros que quepan). */
  colors: string[]
  /** Tareas pendientes ese día. */
  tasks: number
}

/** Indicadores de las píldoras: puntos de color por evento y cuántas tareas hay. */
export function dayIndicators(
  tasks: Task[],
  events: CalendarEvent[],
  days: Date[],
  today: string,
  members: Member[],
): Record<string, DayIndicator> {
  const taskCounts = pendingCountByDay(tasks, days, today)
  const out: Record<string, DayIndicator> = {}
  for (const d of days) {
    const key = dayKey(d)
    // Un punto por evento, con el color de su primera persona.
    const colors = eventsForDay(events, key).map((e) => eventColors(e, members)[0])
    const n = taskCounts[key] ?? 0
    if (colors.length || n) out[key] = { colors, tasks: n }
  }
  return out
}

/** Texto para lectores de pantalla: "2 eventos, 1 tarea". */
export function indicatorLabel(indicator?: DayIndicator): string {
  if (!indicator) return ''
  const parts: string[] = []
  const e = indicator.colors.length
  if (e) parts.push(e === 1 ? '1 evento' : `${e} eventos`)
  if (indicator.tasks) parts.push(indicator.tasks === 1 ? '1 tarea' : `${indicator.tasks} tareas`)
  return parts.join(', ')
}
