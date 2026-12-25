/** Lógica pura de la agenda de un día: junta planes y comidas en orden y les pone texto. */
import type { CalendarEvent, GoogleCalendar, GoogleEvent, Meal, MealSlot, Member } from '../data/types'
import type { DayPlan } from './googleSync'
import { slotLabel } from './meals'
import { memberName } from './tasks'

export type AgendaEntry =
  | { kind: 'homesync'; id: string; event: CalendarEvent }
  | { kind: 'google'; id: string; event: GoogleEvent }
  | { kind: 'meal'; id: string; slot: MealSlot; meal: Meal | null }

/** Hora a la que se coloca cada comida entre los planes. El menú no guarda horas. */
const MEAL_TIME: Record<MealSlot, string> = { lunch: '14:00', dinner: '21:00' }

/** Primero lo de todo el día, luego por hora. A la misma hora, la comida va antes. */
export function dayAgenda(plans: DayPlan[], meals: { slot: MealSlot; meal: Meal | null }[]): AgendaEntry[] {
  const at = (e: AgendaEntry) => (e.kind === 'meal' ? MEAL_TIME[e.slot] : (e.event.start ?? ''))
  const entries: AgendaEntry[] = [
    ...meals.map((m) => ({ kind: 'meal' as const, id: m.slot, ...m })),
    ...plans.map((p) => ({ ...p, id: p.event.id }) as AgendaEntry),
  ]
  // sort es estable: con la misma hora se respeta el orden de arriba.
  return entries.sort((a, b) => at(a).localeCompare(at(b)))
}

/** Lo que va a la izquierda en la agenda: la hora o la comida que es. */
export function entryTime(entry: AgendaEntry): string {
  return entry.kind === 'meal' ? slotLabel(entry.slot) : (entry.event.start ?? 'Todo el día')
}

/** "De 17:00 a 18:00", "A las 12:15" o "Todo el día". */
export function whenText(ev: { start: string | null; end: string | null }): string {
  if (!ev.start) return 'Todo el día'
  return ev.end ? `De ${ev.start} a ${ev.end}` : `A las ${ev.start}`
}

const REPEAT_TEXT = { week: 'cada semana', month: 'cada mes', year: 'cada año' } as const

const sentence = (parts: string[]) => {
  const text = parts.join(', ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * La frase de debajo del título. Con `withTime` incluye la hora (Hoy);
 * sin ella, da por hecho que la hora ya se ve al lado (Agenda).
 */
export function entryDetail(
  entry: AgendaEntry,
  { withTime, members, me, calendars = [] }: { withTime: boolean; members: Member[]; me: string; calendars?: GoogleCalendar[] },
): string {
  if (entry.kind === 'meal') {
    if (withTime) return slotLabel(entry.slot)
    const cook = memberName(members, entry.meal?.cook ?? null, me)
    if (cook === 'ti') return 'Cocinas tú'
    return cook ? `Cocina ${cook}` : members.length > 1 ? 'Cocina quien sea' : ''
  }
  const { event } = entry
  const parts: string[] = []
  if (withTime) parts.push(whenText(event))
  else if (event.end) parts.push(`hasta las ${event.end}`)
  if (entry.kind === 'google') {
    const calendar = calendars.find((c) => c.id === entry.event.calendarId)
    parts.push(calendar ? `Google (${calendar.name})` : 'Google')
  } else {
    if (entry.event.repeat && !withTime) parts.push(REPEAT_TEXT[entry.event.repeat])
    if (entry.event.scope === 'personal' && members.length > 1) parts.push('solo lo ves tú')
  }
  return sentence(parts)
}

/** La frase del saludo de Hoy: cuántas tareas quedan y cuántos planes hay. */
export function daySummary(pending: number, done: number, plans: number): string {
  const planText = plans === 1 ? 'hay 1 plan' : `hay ${plans} planes`
  if (pending > 0) {
    const taskText = pending === 1 ? 'Queda 1 tarea' : `Quedan ${pending} tareas`
    return plans ? `${taskText} y ${planText} para hoy.` : `${taskText} para hoy.`
  }
  if (done > 0) return plans ? `Tareas hechas. Aún ${planText} para hoy.` : 'Todo hecho por hoy.'
  return plans ? `Hoy ${planText} y ninguna tarea.` : 'Hoy no hay tareas ni planes.'
}
