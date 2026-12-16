import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import { inviteExpiry } from '../../logic/invites'
import { newMember, nextFreeColor } from '../../logic/members'
import type { HouseholdRepository } from '../ports'
import type { AppUser, Household, Invite, Member, ProfilePatch, Role } from '../types'
import { getFirebaseApp, useEmulators } from './app'

const toDate = (v: unknown): Date => (v instanceof Timestamp ? v.toDate() : new Date())

function toHousehold(id: string, d: DocumentData): Household {
  return { id, name: d.name, createdBy: d.createdBy, createdAt: toDate(d.createdAt) }
}

function toMember(uid: string, d: DocumentData): Member {
  return {
    uid,
    role: d.role,
    displayName: d.displayName,
    avatar: d.avatar,
    color: d.color,
    note: d.note ?? '',
    joinedAt: toDate(d.joinedAt),
  }
}

function toInvite(id: string, householdId: string, d: DocumentData): Invite {
  return {
    id,
    householdId,
    householdName: d.householdName,
    createdBy: d.createdBy,
    createdAt: toDate(d.createdAt),
    expiresAt: toDate(d.expiresAt),
    revoked: d.revoked === true,
  }
}

function memberData(m: Member, extra: Record<string, unknown> = {}) {
  return {
    role: m.role,
    displayName: m.displayName,
    avatar: m.avatar,
    color: m.color,
    note: m.note,
    joinedAt: serverTimestamp(),
    ...extra,
  }
}

export class FirestoreHouseholdRepository implements HouseholdRepository {
  private db: Firestore

  constructor() {
    // Caché persistente: la app abre sin conexión con lo último que tenía.
    this.db = initializeFirestore(getFirebaseApp(), {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
    if (useEmulators) connectFirestoreEmulator(this.db, '127.0.0.1', 8080)
  }

  private userRef = (uid: string) => doc(this.db, 'users', uid)
  private householdRef = (hid: string) => doc(this.db, 'households', hid)
  private memberRef = (hid: string, uid: string) => doc(this.db, 'households', hid, 'members', uid)
  private invitesCol = (hid: string) => collection(this.db, 'households', hid, 'invites')

  watchUserHousehold(uid: string, cb: (householdId: string | null) => void) {
    return onSnapshot(
      this.userRef(uid),
      { includeMetadataChanges: true },
      (snap) => {
        // Sin conexión y sin caché todavía: esperamos en vez de suponer que no hay hogar.
        if (!snap.exists() && snap.metadata.fromCache) return
        // Esperamos a que el servidor confirme el cambio: así, al crear o unirse a un hogar,
        // el resto de lecturas ya tienen permiso cuando empiezan.
        if (snap.metadata.hasPendingWrites) return
        cb((snap.data()?.householdId as string | undefined) ?? null)
      },
      () => cb(null),
    )
  }

  watchHousehold(hid: string, cb: (h: Household | null) => void) {
    return onSnapshot(
      this.householdRef(hid),
      (snap) => {
        if (!snap.exists() && snap.metadata.fromCache) return
        cb(snap.exists() ? toHousehold(snap.id, snap.data()) : null)
      },
      // Sin permiso = ya no eres miembro.
      () => cb(null),
    )
  }

  watchMembers(hid: string, cb: (m: Member[]) => void) {
    return onSnapshot(
      collection(this.db, 'households', hid, 'members'),
      (snap) => cb(snap.docs.map((d) => toMember(d.id, d.data()))),
      () => cb([]),
    )
  }

  watchInvites(hid: string, cb: (i: Invite[]) => void) {
    const q = query(this.invitesCol(hid), where('revoked', '==', false))
    return onSnapshot(
      q,
      (snap) =>
        cb(
          snap.docs
            .map((d) => toInvite(d.id, hid, d.data()))
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
        ),
      () => cb([]),
    )
  }

  async createHousehold(user: AppUser, name: string) {
    const ref = doc(collection(this.db, 'households'))
    const batch = writeBatch(this.db)
    batch.set(ref, { name: name.trim(), createdBy: user.uid, createdAt: serverTimestamp() })
    batch.set(this.memberRef(ref.id, user.uid), memberData(newMember(user, 'admin', [])))
    batch.set(this.userRef(user.uid), { householdId: ref.id })
    await batch.commit()
    return ref.id
  }

  renameHousehold(hid: string, name: string) {
    return updateDoc(this.householdRef(hid), { name: name.trim() })
  }

  async createInvite(hid: string, createdBy: string) {
    const household = await getDoc(this.householdRef(hid))
    const ref = doc(this.invitesCol(hid))
    const expiresAt = inviteExpiry()
    const data = {
      householdName: household.data()?.name ?? 'Hogar',
      createdBy,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(expiresAt),
      revoked: false,
    }
    await setDoc(ref, data)
    return { ...toInvite(ref.id, hid, data), createdAt: new Date(), expiresAt }
  }

  revokeInvite(hid: string, inviteId: string) {
    return updateDoc(doc(this.invitesCol(hid), inviteId), { revoked: true })
  }

  async getInvite(hid: string, inviteId: string) {
    try {
      const snap = await getDoc(doc(this.invitesCol(hid), inviteId))
      return snap.exists() ? toInvite(snap.id, hid, snap.data()) : null
    } catch {
      return null
    }
  }

  async joinWithInvite(user: AppUser, invite: Invite) {
    const existing = await getDoc(this.memberRef(invite.householdId, user.uid)).catch(() => null)
    const batch = writeBatch(this.db)
    const isNew = !existing?.exists()
    if (isNew) {
      const member = newMember(user, 'member', [])
      batch.set(this.memberRef(invite.householdId, user.uid), memberData(member, { inviteId: invite.id }))
    }
    batch.set(this.userRef(user.uid), { householdId: invite.householdId })
    await batch.commit()
    if (isNew) {
      // Hasta ser miembro no podemos ver los colores de los demás; ahora elegimos uno libre.
      const others = await getDocs(collection(this.db, 'households', invite.householdId, 'members'))
      const taken = others.docs.filter((d) => d.id !== user.uid).map((d) => ({ color: d.data().color as string }))
      await updateDoc(this.memberRef(invite.householdId, user.uid), { color: nextFreeColor(taken) })
    }
  }

  updateProfile(hid: string, uid: string, patch: ProfilePatch) {
    return updateDoc(this.memberRef(hid, uid), { ...patch })
  }

  setRole(hid: string, uid: string, role: Role) {
    return updateDoc(this.memberRef(hid, uid), { role })
  }

  async removeMember(hid: string, uid: string) {
    const batch = writeBatch(this.db)
    batch.delete(this.memberRef(hid, uid))
    await batch.commit()
  }

  async leaveHousehold(hid: string, uid: string) {
    const batch = writeBatch(this.db)
    batch.set(this.userRef(uid), { householdId: null })
    batch.delete(this.memberRef(hid, uid))
    await batch.commit()
  }

  clearUserHousehold(uid: string) {
    return setDoc(this.userRef(uid), { householdId: null })
  }
}
