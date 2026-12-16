import type { AppUser, Avatar, Member, Role } from '../data/types'

/** Paleta pastel para los miembros, en el orden en que se asignan. */
export const MEMBER_COLORS = [
  '#A7B8A7', // salvia
  '#E8C4B8', // melocotón
  '#B8C9DC', // azul niebla
  '#E6D5A8', // arena dorada
  '#CDB8D9', // lavanda
  '#B8D9D3', // menta
  '#E3B8C4', // rosa empolvado
  '#C9BDAF', // topo
] as const

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : ''
  return (first + last).toUpperCase()
}

/** Primer color de la paleta que nadie use aún (o rota si están todos). */
export function nextFreeColor(members: Pick<Member, 'color'>[]): string {
  const used = new Set(members.map((m) => m.color))
  return MEMBER_COLORS.find((c) => !used.has(c)) ?? MEMBER_COLORS[members.length % MEMBER_COLORS.length]
}

export function defaultAvatar(user: AppUser): Avatar {
  return user.photoURL
    ? { kind: 'photo', value: user.photoURL }
    : { kind: 'initials', value: initialsOf(user.displayName) }
}

export function newMember(user: AppUser, role: Role, existing: Member[], now = new Date()): Member {
  return {
    uid: user.uid,
    role,
    displayName: user.displayName.split(' ')[0] || user.displayName || 'Yo',
    avatar: defaultAvatar(user),
    color: nextFreeColor(existing),
    note: '',
    joinedAt: now,
  }
}

export function isAdmin(members: Member[], uid: string): boolean {
  return members.some((m) => m.uid === uid && m.role === 'admin')
}

export function adminCount(members: Member[]): number {
  return members.filter((m) => m.role === 'admin').length
}

/** ¿Quitarle el rol de admin, sacarle o que salga dejaría el hogar sin admins? */
export function wouldLeaveNoAdmin(members: Member[], uid: string): boolean {
  const target = members.find((m) => m.uid === uid)
  if (!target || target.role !== 'admin') return false
  // Si es la única persona del hogar, salir borra el hogar de facto: se permite.
  if (members.length === 1) return false
  return adminCount(members) <= 1
}

/** Orden de la lista: primero yo, luego admins, luego por nombre. */
export function sortMembers(members: Member[], myUid: string): Member[] {
  return [...members].sort((a, b) => {
    if (a.uid === myUid) return -1
    if (b.uid === myUid) return 1
    if (a.role !== b.role) return a.role === 'admin' ? -1 : 1
    return a.displayName.localeCompare(b.displayName, 'es')
  })
}
