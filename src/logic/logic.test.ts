import { describe, expect, it } from 'vitest'
import type { AppUser, Invite, Member } from '../data/types'
import { greeting, longDate, monthYear, weekOf } from './dates'
import { inviteStatus, parseInviteInput } from './invites'
import { initialsOf, isAdmin, newMember, nextFreeColor, MEMBER_COLORS, sortMembers, wouldLeaveNoAdmin } from './members'

const user = (uid: string, name = 'Ana López'): AppUser => ({ uid, displayName: name, email: `${uid}@x.es`, photoURL: null })
const member = (uid: string, role: Member['role'], name = uid): Member => ({
  ...newMember(user(uid, name), role, []),
  displayName: name,
})

describe('miembros', () => {
  it('saca iniciales', () => {
    expect(initialsOf('Ana López García')).toBe('AG')
    expect(initialsOf('samuel')).toBe('S')
    expect(initialsOf('  ')).toBe('?')
  })

  it('asigna el primer color libre', () => {
    expect(nextFreeColor([])).toBe(MEMBER_COLORS[0])
    expect(nextFreeColor([{ color: MEMBER_COLORS[0] }])).toBe(MEMBER_COLORS[1])
  })

  it('crea un miembro con el nombre de pila e iniciales si no hay foto', () => {
    const m = newMember(user('u1'), 'admin', [])
    expect(m.displayName).toBe('Ana')
    expect(m.avatar).toEqual({ kind: 'initials', value: 'AL' })
    expect(m.role).toBe('admin')
  })

  it('detecta admins', () => {
    const ms = [member('a', 'admin'), member('b', 'member')]
    expect(isAdmin(ms, 'a')).toBe(true)
    expect(isAdmin(ms, 'b')).toBe(false)
  })

  it('no deja el hogar sin admin', () => {
    const ms = [member('a', 'admin'), member('b', 'member')]
    expect(wouldLeaveNoAdmin(ms, 'a')).toBe(true)
    expect(wouldLeaveNoAdmin(ms, 'b')).toBe(false)
    expect(wouldLeaveNoAdmin([...ms, member('c', 'admin')], 'a')).toBe(false)
    expect(wouldLeaveNoAdmin([member('a', 'admin')], 'a')).toBe(false)
  })

  it('ordena: yo primero, luego admins, luego por nombre', () => {
    const ms = [member('z', 'member', 'Zoe'), member('b', 'admin', 'Bea'), member('me', 'member', 'Yo'), member('a', 'member', 'Álex')]
    expect(sortMembers(ms, 'me').map((m) => m.uid)).toEqual(['me', 'b', 'a', 'z'])
  })
})

describe('invitaciones', () => {
  const base: Invite = {
    id: 'abc123',
    householdId: 'h',
    householdName: 'Casa',
    createdBy: 'a',
    createdAt: new Date('2026-12-01'),
    expiresAt: new Date('2026-12-08'),
    revoked: false,
  }

  it('calcula el estado', () => {
    expect(inviteStatus(null)).toBe('missing')
    expect(inviteStatus(base, new Date('2026-12-05'))).toBe('valid')
    expect(inviteStatus(base, new Date('2026-12-09'))).toBe('expired')
    expect(inviteStatus({ ...base, revoked: true }, new Date('2026-12-05'))).toBe('revoked')
  })

  it('lee el enlace de invitación', () => {
    expect(parseInviteInput(' https://casa.web.app/invitacion/H1/AbC_12-x ')).toEqual({ householdId: 'H1', inviteId: 'AbC_12-x' })
    expect(parseInviteInput('/invitacion/H1/xyz')).toEqual({ householdId: 'H1', inviteId: 'xyz' })
    expect(parseInviteInput('https://casa.web.app/invitacion/H1')).toBeNull()
    expect(parseInviteInput('hola que tal')).toBeNull()
  })
})

describe('fechas', () => {
  it('saluda según la hora', () => {
    expect(greeting(new Date(2026, 11, 16, 9))).toBe('Buenos días')
    expect(greeting(new Date(2026, 11, 16, 16))).toBe('Buenas tardes')
    expect(greeting(new Date(2026, 11, 16, 23))).toBe('Buenas noches')
  })

  it('formatea fechas en español con mayúscula inicial', () => {
    expect(longDate(new Date(2026, 11, 16))).toBe('Miércoles, 16 de diciembre')
    expect(monthYear(new Date(2026, 11, 16))).toBe('Diciembre 2026')
  })

  it('devuelve la semana de lunes a domingo', () => {
    const week = weekOf(new Date(2026, 11, 16)) // miércoles
    expect(week).toHaveLength(7)
    expect(week[0].getDay()).toBe(1)
    expect(week[0].getDate()).toBe(14)
    expect(week[6].getDate()).toBe(20)
  })
})
