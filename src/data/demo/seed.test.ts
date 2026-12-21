import { describe, expect, it } from 'vitest'
import { isDayKey } from '../../logic/tasks'
import { DEMO_UID, seedDemo } from './seed'

describe('seedDemo', () => {
  const s = seedDemo(new Date(2026, 11, 21, 9))
  const hid = s.users[DEMO_UID].householdId!

  it('deja a la persona de la demo dentro de un hogar, como admin', () => {
    expect(s.households[hid]).toBeDefined()
    expect(s.members[hid][DEMO_UID].role).toBe('admin')
    expect(s.session).toBeNull()
  })

  it('solo usa miembros que existen', () => {
    const uids = new Set(Object.keys(s.members[hid]))
    for (const t of Object.values(s.tasks[hid])) {
      if (t.assignee) expect(uids).toContain(t.assignee)
      for (const u of t.rotation ?? []) expect(uids).toContain(u)
    }
    for (const e of Object.values(s.events[hid])) for (const u of e.who) expect(uids).toContain(u)
  })

  it('usa fechas válidas y relativas al día de hoy', () => {
    for (const t of Object.values(s.tasks[hid])) if (t.due) expect(isDayKey(t.due)).toBe(true)
    expect(Object.values(s.events[hid]).some((e) => e.date === '2026-12-21')).toBe(true)
    expect(Object.values(s.meals[hid]).some((m) => m.date === '2026-12-21')).toBe(true)
  })

  it('tiene items para cada lista', () => {
    for (const l of Object.values(s.lists[hid])) expect(Object.keys(s.items[l.id] ?? {}).length).toBeGreaterThan(0)
  })
})
