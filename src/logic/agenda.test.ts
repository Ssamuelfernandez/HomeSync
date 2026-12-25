import { describe, expect, it } from 'vitest'
import type { CalendarEvent, Meal, Member, Task } from '../data/types'
import { dayAgenda, daySummary, entryDetail, entryTime, whenText } from './agenda'
import { dayTitle, shortDay } from './dates'
import { mergePlans } from './googleSync'
import { listDetail } from './lists'
import { splitNote } from './notes'
import { comingLabel, taskDetail } from './tasks'

const ev = (p: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id: 'e',
  title: 'Plan',
  scope: 'household',
  ownerId: 'ana',
  createdAt: new Date(2026, 11, 1),
  date: '2026-12-15',
  start: null,
  end: null,
  who: [],
  repeat: null,
  note: '',
  ...p,
})
const meal = (p: Partial<Meal> = {}): Meal => ({
  id: '2026-12-15_lunch',
  date: '2026-12-15',
  slot: 'lunch',
  dish: 'Tortilla',
  ingredients: [],
  cook: null,
  updatedBy: 'ana',
  ...p,
})
const member = (uid: string, displayName: string): Member => ({
  uid,
  displayName,
  role: 'member',
  avatar: { kind: 'initials', value: displayName[0] },
  color: '#A7B8A7',
  note: '',
  joinedAt: new Date(2026, 0, 1),
})
const members = [member('ana', 'Ana'), member('bea', 'Bea')]
const task = (p: Partial<Task> = {}): Task => ({
  id: 't',
  title: 'Basura',
  scope: 'household',
  ownerId: 'ana',
  createdAt: new Date(2026, 11, 1),
  assignee: null,
  due: null,
  repeat: null,
  rotation: null,
  done: false,
  doneAt: null,
  doneBy: null,
  lastDoneAt: null,
  lastDoneBy: null,
  ...p,
})

describe('agenda del día', () => {
  it('coloca las comidas entre los planes', () => {
    const plans = mergePlans([ev({ id: 'tarde', start: '17:00' }), ev({ id: 'cumple' }), ev({ id: 'dentista', start: '09:15' }), ev({ id: 'vecinos', start: '21:00' })], [])
    const out = dayAgenda(plans, [
      { slot: 'lunch', meal: meal() },
      { slot: 'dinner', meal: null },
    ])
    expect(out.map((e) => e.id)).toEqual(['cumple', 'dentista', 'lunch', 'tarde', 'dinner', 'vecinos'])
    expect(out.map(entryTime)).toEqual(['Todo el día', '09:15', 'Comida', '17:00', 'Cena', '21:00'])
  })

  it('texto de la hora', () => {
    expect(whenText({ start: null, end: null })).toBe('Todo el día')
    expect(whenText({ start: '12:15', end: null })).toBe('A las 12:15')
    expect(whenText({ start: '17:00', end: '18:00' })).toBe('De 17:00 a 18:00')
  })

  it('la frase de cada entrada, con y sin la hora al lado', () => {
    const opts = { members, me: 'ana' }
    const plan = dayAgenda(mergePlans([ev({ start: '17:00', end: '18:00', repeat: 'week' })], []), [])[0]
    expect(entryDetail(plan, { ...opts, withTime: true })).toBe('De 17:00 a 18:00')
    expect(entryDetail(plan, { ...opts, withTime: false })).toBe('Hasta las 18:00, cada semana')
    const mine = dayAgenda(mergePlans([ev({ start: '12:15', scope: 'personal' })], []), [])[0]
    expect(entryDetail(mine, { ...opts, withTime: true })).toBe('A las 12:15, solo lo ves tú')
    const cooked = (cook: string | null) => dayAgenda([], [{ slot: 'lunch', meal: meal({ cook }) }])[0]
    expect(entryDetail(cooked('bea'), { ...opts, withTime: false })).toBe('Cocina Bea')
    expect(entryDetail(cooked('ana'), { ...opts, withTime: false })).toBe('Cocinas tú')
    expect(entryDetail(cooked(null), { ...opts, withTime: false })).toBe('Cocina quien sea')
    expect(entryDetail(cooked('bea'), { ...opts, withTime: true })).toBe('Comida')
  })

  it('un evento de Google dice de qué calendario es', () => {
    const google = { id: 'g', calendarId: 'c', title: 'Reunión', date: '2026-12-15', endDate: '2026-12-15', start: '09:30', end: null, color: '#000', link: null }
    const entry = dayAgenda(mergePlans([], [google]), [])[0]
    const calendars = [{ id: 'c', name: 'Trabajo', color: '#000', primary: true, writable: true }]
    expect(entryDetail(entry, { withTime: true, members, me: 'ana', calendars })).toBe('A las 09:30, Google (Trabajo)')
    expect(entryDetail(entry, { withTime: false, members, me: 'ana' })).toBe('Google')
  })

  it('resumen de Hoy', () => {
    expect(daySummary(3, 1, 2)).toBe('Quedan 3 tareas y hay 2 planes para hoy.')
    expect(daySummary(1, 0, 0)).toBe('Queda 1 tarea para hoy.')
    expect(daySummary(0, 2, 1)).toBe('Tareas hechas. Aún hay 1 plan para hoy.')
    expect(daySummary(0, 2, 0)).toBe('Todo hecho por hoy.')
    expect(daySummary(0, 0, 1)).toBe('Hoy hay 1 plan y ninguna tarea.')
    expect(daySummary(0, 0, 0)).toBe('Hoy no hay tareas ni planes.')
  })

  it('títulos de los días', () => {
    const now = new Date(2026, 11, 15)
    expect(shortDay(now)).toBe('martes 15 dic')
    expect(dayTitle(now, now)).toBe('Hoy, martes 15')
    expect(dayTitle(new Date(2026, 11, 17), now)).toBe('Jueves 17')
    expect(dayTitle(new Date(2027, 0, 5), now)).toBe('Martes 5 de enero')
  })
})

describe('frase de cada tarea', () => {
  const today = '2026-12-15'
  const opts = { today, members, me: 'ana', done: false, showDue: false }

  it('repetición y turnos', () => {
    const daily = { every: 1, unit: 'day' as const }
    expect(taskDetail(task(), opts).text).toBe('')
    expect(taskDetail(task({ due: today, repeat: { every: 3, unit: 'day' } }), opts).text).toBe('Cada 3 días')
    expect(taskDetail(task({ due: today, repeat: daily, rotation: ['ana', 'bea'] }), opts).text).toBe('Cada día, por turnos')
  })

  it('fecha: día de la semana si está cerca', () => {
    const weekly = { every: 1, unit: 'week' as const }
    expect(comingLabel('2026-12-16', today)).toBe('Mañana')
    expect(comingLabel('2026-12-17', today)).toBe('Jueves')
    expect(comingLabel('2026-12-29', today)).toBe('mar, 29 dic')
    expect(taskDetail(task({ due: '2026-12-17', repeat: weekly, rotation: ['ana', 'bea'] }), { ...opts, showDue: true }).text).toBe('Jueves, por turnos')
    expect(taskDetail(task({ due: '2026-12-17', repeat: weekly }), { ...opts, showDue: true }).text).toBe('Jueves, cada semana')
    expect(taskDetail(task({ due: '2026-12-29' }), { ...opts, showDue: true }).text).toBe('Mar, 29 dic')
  })

  it('atrasadas, personales y hechas', () => {
    expect(taskDetail(task({ due: '2026-12-14' }), opts)).toEqual({ text: 'Era para ayer', late: true })
    expect(taskDetail(task({ due: '2026-12-10' }), opts).text).toBe('Era para el jue, 10 dic')
    expect(taskDetail(task({ scope: 'personal' }), opts).text).toBe('Solo la ves tú')
    expect(taskDetail(task({ scope: 'personal' }), { ...opts, members: [members[0]] }).text).toBe('')
    expect(taskDetail(task({ done: true, doneBy: 'bea' }), { ...opts, done: true }).text).toBe('Hecha por Bea')
    expect(taskDetail(task({ lastDoneBy: 'ana' }), { ...opts, done: true }).text).toBe('Hecha por ti')
  })
})

describe('listas y notas', () => {
  it('lo que falta en una lista', () => {
    expect(listDetail('Mercado', 4, 6)).toBe('Mercado, faltan 4 cosas')
    expect(listDetail('', 1, 1)).toBe('Falta 1 cosa')
    expect(listDetail('Mercado', 0, 3)).toBe('Mercado, todo comprado')
    expect(listDetail('', 0, 0)).toBe('Lista vacía')
  })

  it('la primera línea corta hace de título', () => {
    expect(splitNote('Wifi\nEn la nevera')).toEqual({ title: 'Wifi', body: 'En la nevera' })
    expect(splitNote('Comprar pilas')).toEqual({ title: null, body: 'Comprar pilas' })
    expect(splitNote('\nhola')).toEqual({ title: null, body: '\nhola' })
    expect(splitNote(`${'a'.repeat(61)}\nb`).title).toBeNull()
  })
})
