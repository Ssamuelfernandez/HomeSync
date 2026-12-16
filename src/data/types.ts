/** Entidades del dominio. No dependen de ningún backend. */

export type Role = 'admin' | 'member'

/** Ámbito de un elemento: del hogar o solo mío. */
export type Scope = 'household' | 'personal'

export interface AppUser {
  uid: string
  displayName: string
  email: string
  photoURL: string | null
}

export type Avatar =
  | { kind: 'photo'; value: string }
  | { kind: 'initials'; value: string }
  | { kind: 'emoji'; value: string }

export interface Household {
  id: string
  name: string
  createdBy: string
  createdAt: Date
}

export interface Member {
  uid: string
  role: Role
  displayName: string
  avatar: Avatar
  /** Color pastel del miembro, en hex. */
  color: string
  /** Un dato útil de casa, por ejemplo "alérgico al gluten". */
  note: string
  joinedAt: Date
}

export interface Invite {
  id: string
  householdId: string
  householdName: string
  createdBy: string
  createdAt: Date
  expiresAt: Date
  revoked: boolean
}

/** Campos del perfil que cada miembro puede editar de sí mismo. */
export type ProfilePatch = Partial<Pick<Member, 'displayName' | 'avatar' | 'color' | 'note'>>
