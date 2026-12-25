import { describe, expect, it } from 'vitest'
import type { CalendarEvent, Meal, Task } from '../data/types'
import { monthDays, weekOf } from './dates'
import { dayIndicators, eventsForDay, eventsInScope, indicatorLabel, occursOn } from './events'
import { collectIngredients, findDish, firstFreeMeal, mealId, mealsOfDay, parseIngredients, pastDishes } from './meals'

const ev = (p: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id: Math.random().toString(36).slice(2),
  title: 'Evento',
  scope: 'household',
  ownerId: 'ana',
  createdAt: new Date(2026, 11, 1),
  date: '2026-12-16',
  start: null,
  end: null,
  who: [],
  repeat: null,
  note: '',
  ...p,
})

describe('cuándo cae un evento', () => {
  it('sin repetir, solo su día', () => {
    expect(occursOn(ev(), '2026-12-16')).toBe(true)
    expect(occursOn(ev(), '2026-12-23')).toBe(false)
  })

  it('cada semana, mismo día de la semana y nunca antes de empezar', () => {
    const e = ev({ repeat: 'week' })
    expect(occursOn(e, '2026-12-23')).toBe(true)
    expect(occursOn(e, '2027-01-06')).toBe(true)
    expect(occursOn(e, '2026-12-24')).toBe(false)
    expect(occursOn(e, '2026-12-09')).toBe(false)
  })

  it('cada mes, mismo día o el último si no existe', () => {
    const e = ev({ date: '2026-01-31', repeat: 'month' })
    expect(occursOn(e, '2026-02-28')).toBe(true)
    expect(occursOn(e, '2026-03-31')).toBe(true)
    expect(occursOn(e, '2026-04-30')).toBe(true)
    expect(occursOn(e, '2026-04-29')).toBe(false)
  })

  it('cada año (cumpleaños), también el 29 de febrero', () => {
    expect(occursOn(ev({ date: '1990-05-03', repeat: 'year' }), '2027-05-03')).toBe(true)
    expect(occursOn(ev({ date: '1990-05-03', repeat: 'year' }), '2027-06-03')).toBe(false)
    expect(occursOn(ev({ date: '2024-02-29', repeat: 'year' }), '2027-02-28')).toBe(true)
  })
})

describe('qué se ve', () => {
  const casa = ev({ title: 'Cena familiar' })
  const conBea = ev({ title: 'Médico', who: ['bea'] })
  const mio = ev({ title: 'Gimnasio', scope: 'personal', ownerId: 'bea' })
  const deAna = ev({ title: 'Secreto', scope: 'personal', ownerId: 'ana' })
  const all = [casa, conBea, mio, deAna]

  it('Hogar: lo del hogar', () => {
    expect(eventsInScope(all, 'household', 'bea', true).map((e) => e.title)).toEqual(['Cena familiar', 'Médico'])
  })

  it('Mío: lo personal mío y lo del hogar donde voy', () => {
    expect(eventsInScope(all, 'personal', 'bea', true).map((e) => e.title)).toEqual(['Médico', 'Gimnasio'])
  })

  it('sin selector: todo lo que puedo ver', () => {
    expect(eventsInScope(all, 'personal', 'bea', false)).toHaveLength(3)
  })

  it('del día: primero todo el día y luego por hora', () => {
    const day = eventsForDay([ev({ title: 'B', start: '18:00' }), ev({ title: 'A', start: '09:30' }), ev({ title: 'Cumple' })], '2026-12-16')
    expect(day.map((e) => e.title)).toEqual(['Cumple', 'A', 'B'])
  })
})

describe('indicadores', () => {
  it('cuenta planes y tareas por día', () => {
    const task: Task = {
      id: 't',
      title: 'Basura',
      scope: 'household',
      ownerId: 'ana',
      createdAt: new Date(),
      assignee: null,
      due: '2026-12-17',
      repeat: null,
      rotation: null,
      done: false,
      doneAt: null,
      doneBy: null,
      lastDoneAt: null,
      lastDoneBy: null,
    }
    const events = [ev({ who: ['bea'] }), ev({ date: '2026-12-14', repeat: 'week' })]
    const ind = dayIndicators([task], events, weekOf(new Date(2026, 11, 16)), '2026-12-16')
    expect(ind['2026-12-16']).toEqual({ events: 1, tasks: 0 })
    expect(ind['2026-12-17']).toEqual({ events: 0, tasks: 1 })
    expect(ind['2026-12-14']).toEqual({ events: 1, tasks: 0 })
    expect(ind['2026-12-15']).toBeUndefined()
    expect(indicatorLabel({ events: 2, tasks: 1 })).toBe('2 planes, 1 tarea')
  })

  it('el mes empieza en lunes y acaba en domingo', () => {
    const days = monthDays(new Date(2026, 11, 16))
    expect(days[0].getDay()).toBe(1)
    expect(days[days.length - 1].getDay()).toBe(0)
    expect(days.length % 7).toBe(0)
  })
})

describe('menú', () => {
  const meal = (date: string, dish: string, ingredients: string[], slot: Meal['slot'] = 'lunch'): Meal => ({
    id: `${date}_${slot}`,
    date,
    slot,
    dish,
    ingredients,
    cook: null,
    updatedBy: 'ana',
  })

  it('separa ingredientes por comas o líneas, sin vacíos ni repetidos', () => {
    expect(parseIngredients('tomate, Cebolla\n cebolla ,, ajo')).toEqual(['tomate', 'Cebolla', 'ajo'])
  })

  it('junta los ingredientes de la semana desde hoy, sin repetir', () => {
    const meals = [
      meal('2026-12-15', 'Sopa', ['fideos']),
      meal('2026-12-16', 'Lentejas', ['lentejas', 'Chorizo', 'cebolla']),
      meal('2026-12-17', 'Tortilla', ['huevos', 'Cebolla', 'patatas'], 'dinner'),
    ]
    const out = collectIngredients(meals, '2026-12-16')
    expect(out.map((i) => i.text)).toEqual(['lentejas', 'Chorizo', 'cebolla', 'huevos', 'patatas'])
    expect(out.find((i) => i.text === 'cebolla')?.dishes).toEqual(['Lentejas', 'Tortilla'])
  })

  it('sugiere platos ya hechos, el último primero, sin repetir', () => {
    const history = [meal('2026-11-02', 'Lentejas', ['lentejas']), meal('2026-12-01', 'lentejas', ['lentejas', 'chorizo']), meal('2026-11-20', 'Pizza', [])]
    expect(pastDishes(history).map((m) => m.dish)).toEqual(['lentejas', 'Pizza'])
    expect(findDish(history, 'LENTEJAS ')?.ingredients).toEqual(['lentejas', 'chorizo'])
    expect(findDish(history, '')).toBeUndefined()
  })

  it('el "+" propone el primer hueco libre y, si no queda ninguno, la primera comida', () => {
    const days = ['2026-12-15', '2026-12-16']
    const taken = new Set([mealId(days[0], 'lunch'), mealId(days[0], 'dinner'), mealId(days[1], 'lunch')])
    expect(firstFreeMeal(days, (id) => taken.has(id))).toEqual({ date: days[1], slot: 'dinner' })
    expect(firstFreeMeal(days, () => true)).toEqual({ date: days[0], slot: 'lunch' })
  })

  it('las comidas de un día salen con sus huecos en el hogar y solo las que cocino en Mío', () => {
    const date = '2026-12-15'
    const lunch = { id: mealId(date, 'lunch'), cook: 'ana' } as Meal
    const dinner = { id: mealId(date, 'dinner'), cook: 'bea' } as Meal
    const slots = (r: { slot: string }[]) => r.map((x) => x.slot)
    expect(slots(mealsOfDay([lunch], date, { cook: null, gaps: true }))).toEqual(['lunch', 'dinner'])
    expect(slots(mealsOfDay([lunch], date, { cook: null, gaps: false }))).toEqual(['lunch'])
    expect(slots(mealsOfDay([lunch, dinner], date, { cook: 'ana', gaps: false }))).toEqual(['lunch'])
  })
})
