/**
 * Interfaces de la capa de datos. La UI solo conoce estas interfaces;
 * Firebase y el modo demo son implementaciones intercambiables.
 */
import type { AppUser, Household, Invite, Member, ProfilePatch, Role } from './types'

export type Unsubscribe = () => void

export interface AuthService {
  /** Llama a `cb` con el usuario actual (o null) y cada vez que cambie. */
  onUserChanged(cb: (user: AppUser | null) => void): Unsubscribe
  signInWithGoogle(): Promise<void>
  signOut(): Promise<void>
}

export interface HouseholdRepository {
  /** Id del hogar del usuario (o null), en tiempo real. */
  watchUserHousehold(uid: string, cb: (householdId: string | null) => void): Unsubscribe
  watchHousehold(householdId: string, cb: (household: Household | null) => void): Unsubscribe
  watchMembers(householdId: string, cb: (members: Member[]) => void): Unsubscribe
  watchInvites(householdId: string, cb: (invites: Invite[]) => void): Unsubscribe

  createHousehold(user: AppUser, name: string): Promise<string>
  renameHousehold(householdId: string, name: string): Promise<void>

  createInvite(householdId: string, createdBy: string): Promise<Invite>
  revokeInvite(householdId: string, inviteId: string): Promise<void>
  getInvite(householdId: string, inviteId: string): Promise<Invite | null>
  joinWithInvite(user: AppUser, invite: Invite): Promise<void>

  updateProfile(householdId: string, uid: string, patch: ProfilePatch): Promise<void>
  setRole(householdId: string, uid: string, role: Role): Promise<void>
  removeMember(householdId: string, uid: string): Promise<void>
  leaveHousehold(householdId: string, uid: string): Promise<void>
  /** Limpia la referencia al hogar cuando el usuario ya no es miembro. */
  clearUserHousehold(uid: string): Promise<void>
}

export interface DataBackend {
  kind: 'firebase' | 'demo'
  auth: AuthService
  households: HouseholdRepository
}
