import { describe, expect, it } from 'vitest'
import type { CalendarEvent, Member } from '../data/types'
import { occursOn } from './events'
import {
  eventsToSync,
  fromGoogleApi,
  googleEventId,
  googleEventsForDay,
  hashOf,
  mergePlans,
  planSync,
  recurrenceFor,
  toGoogleBody,
  withGoogleDots,
} from './googleSync'
import { weekOf } from './dates'

const ev = (p: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id: 'AbC123xyz',
  title: 'Cena en casa',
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

const members = [
  { uid: 'ana', displayName: 'Ana' },
  { uid: 'luis', displayName: 'Luis' },
] as Member[]

const TZ = 'Europe/Madrid'

describe('id del evento en Google', () => {
  it('solo usa caracteres que Google admite y distingue mayúsculas', () => {
    const a = googleEventId('AbC123xyz')
    expect(a).toMatch(/^[a-v0-9]{5,1024}$/)
    expect(a).not.toBe(googleEventId('abc123xyz'))
    expect(googleEventId('AbC123xyz')).toBe(a)
  })
})

describe('convertir a Google', () => {
  it('todo el día termina al día siguiente (no incluido)', () => {
    const b = toGoogleBody(ev(), 'h1', members, TZ)
    expect(b.start).toEqual({ date: '2026-12-16' })
    expect(b.end).toEqual({ date: '2026-12-17' })
    expect(b.recurrence).toBeUndefined()
  })

  it('con hora y sin fin dura una hora; cruza la medianoche si hace falta', () => {
    expect(toGoogleBody(ev({ start: '20:00' }), 'h1', members, TZ).end).toEqual({ dateTime: '2026-12-16T21:00:00', timeZone: TZ })
    expect(toGoogleBody(ev({ start: '23:30' }), 'h1', members, TZ).end).toEqual({ dateTime: '2026-12-17T00:30:00', timeZone: TZ })
    expect(toGoogleBody(ev({ date: '2026-12-31', start: '23:30' }), 'h1', members, TZ).end).toEqual({
      dateTime: '2027-01-01T00:30:00',
      timeZone: TZ,
    })
  })

  it('un fin antes del inicio es del día siguiente', () => {
    const b = toGoogleBody(ev({ start: '22:00', end: '01:00' }), 'h1', members, TZ)
    expect(b.start).toEqual({ dateTime: '2026-12-16T22:00:00', timeZone: TZ })
    expect(b.end).toEqual({ dateTime: '2026-12-17T01:00:00', timeZone: TZ })
  })

  it('lleva la nota, quién va y las marcas de HomeSync', () => {
    const b = toGoogleBody(ev({ note: 'Traer vino', who: ['ana', 'luis'] }), 'h1', members, TZ)
    expect(b.description).toContain('Traer vino')
    expect(b.description).toContain('Van: Ana, Luis')
    expect(b.extendedProperties.private).toMatchObject({ homesync: 'h1', hsOwner: 'household' })
    expect(b.extendedProperties.private.hsHash).toBeTruthy()
    const personal = toGoogleBody(ev({ scope: 'personal', ownerId: 'luis' }), 'h1', members, TZ)
    expect(personal.extendedProperties.private.hsOwner).toBe('luis')
    expect(personal.description).not.toContain('Van:')
  })

  it('la huella cambia si cambia el contenido y no si no cambia', () => {
    const a = toGoogleBody(ev(), 'h1', members, TZ).extendedProperties.private.hsHash
    expect(toGoogleBody(ev(), 'h1', members, TZ).extendedProperties.private.hsHash).toBe(a)
    expect(toGoogleBody(ev({ title: 'Otra' }), 'h1', members, TZ).extendedProperties.private.hsHash).not.toBe(a)
    expect(hashOf('a')).not.toBe(hashOf('b'))
  })
})

describe('repeticiones', () => {
  it('semana, mes y año', () => {
    expect(recurrenceFor({ date: '2026-12-16', repeat: 'week' })).toEqual(['RRULE:FREQ=WEEKLY'])
    expect(recurrenceFor({ date: '2026-12-16', repeat: 'month' })).toEqual(['RRULE:FREQ=MONTHLY;BYMONTHDAY=16'])
    expect(recurrenceFor({ date: '2026-12-16', repeat: 'year' })).toEqual(['RRULE:FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=16'])
    expect(recurrenceFor({ date: '2026-12-16', repeat: null })).toBeUndefined()
  })

  it('el 31 cae el último día del mes, como en HomeSync', () => {
    expect(recurrenceFor({ date: '2027-01-31', repeat: 'month' })).toEqual(['RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1'])
    expect(recurrenceFor({ date: '2028-02-29', repeat: 'year' })).toEqual(['RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1'])
    // HomeSync pone el del 31 el 28 de febrero de 2027, igual que la regla de Google.
    expect(occursOn({ date: '2027-01-31', repeat: 'month' }, '2027-02-28')).toBe(true)
  })
})

describe('qué se copia y qué se borra', () => {
  const events = [ev({ id: 'h' }), ev({ id: 'mine', scope: 'personal', ownerId: 'ana' }), ev({ id: 'other', scope: 'personal', ownerId: 'luis' })]

  it('lo del hogar y, si quiero, lo personal mío; nunca lo de otros', () => {
    expect(eventsToSync(events, 'ana', true).map((e) => e.id)).toEqual(['h', 'mine'])
    expect(eventsToSync(events, 'ana', false).map((e) => e.id)).toEqual(['h'])
  })

  it('crea lo nuevo, cambia lo distinto y deja lo igual', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((id) => toGoogleBody(ev({ id, title: id }), 'h1', members, TZ))
    const plan = planSync([a, b, c], [
      { id: b.id, hash: b.extendedProperties.private.hsHash, owner: 'household' },
      { id: c.id, hash: 'vieja', owner: 'household' },
    ], 'ana')
    expect(plan.insert.map((x) => x.id)).toEqual([a.id])
    expect(plan.update.map((x) => x.id)).toEqual([c.id])
    expect(plan.remove).toEqual([])
  })

  it('borra lo que ya no existe, pero no lo personal de otro miembro', () => {
    const plan = planSync([], [
      { id: 'hsgone', hash: 'x', owner: 'household' },
      { id: 'hsminegone', hash: 'x', owner: 'ana' },
      { id: 'hsluis', hash: 'x', owner: 'luis' },
    ], 'ana')
    expect(plan.remove).toEqual(['hsgone', 'hsminegone'])
  })
})

describe('leer de Google', () => {
  it('ignora cancelados y los copiados por HomeSync', () => {
    expect(fromGoogleApi({ id: '1', status: 'cancelled', start: { date: '2026-12-16' } }, 'c', '#000')).toBeNull()
    expect(fromGoogleApi({ id: '1', start: { date: '2026-12-16' }, extendedProperties: { private: { homesync: 'h1' } } }, 'c', '#000')).toBeNull()
  })

  it('todo el día de varios días', () => {
    const e = fromGoogleApi({ id: '1', summary: 'Viaje', start: { date: '2026-12-16' }, end: { date: '2026-12-19' } }, 'c', '#123456')!
    expect(e).toMatchObject({ date: '2026-12-16', endDate: '2026-12-18', start: null, color: '#123456', title: 'Viaje' })
    expect(googleEventsForDay([e], '2026-12-18')).toHaveLength(1)
    expect(googleEventsForDay([e], '2026-12-19')).toHaveLength(0)
  })

  it('con hora, en la hora local; sin título se dice', () => {
    const s = new Date(2026, 11, 16, 9, 30)
    const f = new Date(2026, 11, 16, 10, 0)
    const e = fromGoogleApi({ id: '1', start: { dateTime: s.toISOString() }, end: { dateTime: f.toISOString() } }, 'c', '#000')!
    expect(e).toMatchObject({ date: '2026-12-16', endDate: '2026-12-16', start: '09:30', end: '10:00', title: '(Sin título)' })
  })

  it('si acaba a medianoche no ocupa el día siguiente; si dura varios días, los siguientes salen como todo el día', () => {
    const e = fromGoogleApi(
      { id: '1', start: { dateTime: new Date(2026, 11, 16, 22).toISOString() }, end: { dateTime: new Date(2026, 11, 17, 0).toISOString() } },
      'c',
      '#000',
    )!
    expect(e.endDate).toBe('2026-12-16')
    const long = fromGoogleApi(
      { id: '2', start: { dateTime: new Date(2026, 11, 16, 22).toISOString() }, end: { dateTime: new Date(2026, 11, 17, 2).toISOString() } },
      'c',
      '#000',
    )!
    expect(googleEventsForDay([long], '2026-12-17')[0].start).toBeNull()
  })

  it('añade puntos de color a las píldoras', () => {
    const e = fromGoogleApi({ id: '1', start: { date: '2026-12-16' } }, 'c', '#abcdef')!
    const days = weekOf(new Date(2026, 11, 16))
    const out = withGoogleDots({ '2026-12-16': { colors: ['#111111'], tasks: 2 } }, [e], days)
    expect(out['2026-12-16']).toEqual({ colors: ['#111111', '#abcdef'], tasks: 2 })
    expect(out['2026-12-15']).toBeUndefined()
  })
})

describe('juntar planes', () => {
  it('ordena por hora mezclando HomeSync y Google', () => {
    const g = fromGoogleApi(
      { id: 'g', summary: 'Reunión', start: { dateTime: new Date(2026, 11, 16, 9, 30).toISOString() }, end: { dateTime: new Date(2026, 11, 16, 10).toISOString() } },
      'c',
      '#000',
    )!
    const out = mergePlans([ev({ id: 'cena', start: '21:00' }), ev({ id: 'dia' })], [g])
    expect(out.map((p) => p.event.id)).toEqual(['dia', 'c/g', 'cena'])
  })
})
