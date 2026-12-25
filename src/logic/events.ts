/** Lógica pura del calendario: cuándo cae un evento y qué se ve cada día. */
import type { CalendarEvent, Scope, Task } from '../data/types'
import { dayKey, fromKey, pendingCountByDay } from './tasks'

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

export interface DayIndicator {
  /** Planes ese día. */
  events: number
  /** Tareas pendientes ese día. */
  tasks: number
}

/** Qué hay cada día, para los puntos del calendario. */
export function dayIndicators(tasks: Task[], events: CalendarEvent[], days: Date[], today: string): Record<string, DayIndicator> {
  const taskCounts = pendingCountByDay(tasks, days, today)
  const out: Record<string, DayIndicator> = {}
  for (const d of days) {
    const key = dayKey(d)
    const n = eventsForDay(events, key).length
    const t = taskCounts[key] ?? 0
    if (n || t) out[key] = { events: n, tasks: t }
  }
  return out
}

export function planCount(n: number): string {
  return n === 1 ? '1 plan' : `${n} planes`
}

/** Texto para lectores de pantalla: "2 planes, 1 tarea". */
export function indicatorLabel(indicator?: DayIndicator): string {
  if (!indicator) return ''
  const parts: string[] = []
  if (indicator.events) parts.push(planCount(indicator.events))
  if (indicator.tasks) parts.push(indicator.tasks === 1 ? '1 tarea' : `${indicator.tasks} tareas`)
  return parts.join(', ')
}
