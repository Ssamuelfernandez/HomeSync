/**
 * Tests de las reglas de Firestore. Se ejecutan contra el emulador:
 *   npm run test:rules
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, setDoc, Timestamp, updateDoc, writeBatch, type Firestore } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

let env: RulesTestEnvironment

const profile = (name: string) => ({
  displayName: name,
  avatar: { kind: 'initials', value: name[0] },
  color: '#A7B8A7',
  note: '',
  joinedAt: Timestamp.now(),
})

const db = (uid: string): Firestore => env.authenticatedContext(uid).firestore() as unknown as Firestore

/** Crea un hogar "h1" con Ana (admin) y Bea (miembro), y una invitación válida y otra caducada. */
async function seed() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore() as unknown as Firestore
    await setDoc(doc(d, 'households/h1'), { name: 'Casa', createdBy: 'ana', createdAt: Timestamp.now() })
    await setDoc(doc(d, 'households/h1/members/ana'), { role: 'admin', ...profile('Ana') })
    await setDoc(doc(d, 'households/h1/members/bea'), { role: 'member', ...profile('Bea') })
    await setDoc(doc(d, 'users/ana'), { householdId: 'h1' })
    await setDoc(doc(d, 'users/bea'), { householdId: 'h1' })
    const invite = { householdName: 'Casa', createdBy: 'ana', createdAt: Timestamp.now(), revoked: false }
    await setDoc(doc(d, 'households/h1/invites/ok'), { ...invite, expiresAt: Timestamp.fromMillis(Date.now() + 864e5) })
    await setDoc(doc(d, 'households/h1/invites/old'), { ...invite, expiresAt: Timestamp.fromMillis(Date.now() - 1000) })
    await setDoc(doc(d, 'households/h1/invites/off'), { ...invite, revoked: true, expiresAt: Timestamp.fromMillis(Date.now() + 864e5) })
  })
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-homesync',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await seed()
})

describe('crear hogar', () => {
  it('se puede crear un hogar quedando como admin', async () => {
    const d = db('carla')
    const b = writeBatch(d)
    b.set(doc(d, 'households/h2'), { name: 'Piso', createdBy: 'carla', createdAt: Timestamp.now() })
    b.set(doc(d, 'households/h2/members/carla'), { role: 'admin', ...profile('Carla') })
    b.set(doc(d, 'users/carla'), { householdId: 'h2' })
    await assertSucceeds(b.commit())
  })

  it('no se puede hacer admin de un hogar ajeno ya existente', async () => {
    const d = db('carla')
    await assertFails(setDoc(doc(d, 'households/h1/members/carla'), { role: 'admin', ...profile('Carla') }))
  })

  it('no se puede crear un hogar a nombre de otro', async () => {
    const d = db('carla')
    const b = writeBatch(d)
    b.set(doc(d, 'households/h3'), { name: 'X', createdBy: 'ana', createdAt: Timestamp.now() })
    b.set(doc(d, 'households/h3/members/carla'), { role: 'admin', ...profile('Carla') })
    await assertFails(b.commit())
  })
})

describe('unirse con invitación', () => {
  const join = (inviteId: string) => {
    const d = db('carla')
    const b = writeBatch(d)
    b.set(doc(d, 'households/h1/members/carla'), { role: 'member', inviteId, ...profile('Carla') })
    b.set(doc(d, 'users/carla'), { householdId: 'h1' })
    return b.commit()
  }

  it('con invitación válida', () => assertSucceeds(join('ok')))
  it('no con invitación caducada', () => assertFails(join('old')))
  it('no con invitación anulada', () => assertFails(join('off')))
  it('no con invitación inexistente', () => assertFails(join('nope')))

  it('no se puede apuntar a un hogar sin ser miembro', async () => {
    await assertFails(setDoc(doc(db('carla'), 'users/carla'), { householdId: 'h1' }))
  })

  it('cualquiera con sesión lee una invitación por su id, pero no la lista', async () => {
    await assertSucceeds(getDoc(doc(db('carla'), 'households/h1/invites/ok')))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore() as unknown as Firestore, 'households/h1/invites/ok')))
  })
})

describe('lectura', () => {
  it('los miembros ven el hogar; los demás no', async () => {
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1')))
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/members/ana')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/members/ana')))
  })
})

describe('perfiles y roles', () => {
  it('cada uno edita su perfil', async () => {
    await assertSucceeds(updateDoc(doc(db('bea'), 'households/h1/members/bea'), { note: 'Vegetariana', color: '#E8C4B8' }))
  })

  it('nadie se sube el rol a sí mismo', async () => {
    await assertFails(updateDoc(doc(db('bea'), 'households/h1/members/bea'), { role: 'admin' }))
  })

  it('un miembro no edita el perfil de otro', async () => {
    await assertFails(updateDoc(doc(db('bea'), 'households/h1/members/ana'), { note: 'hola' }))
  })

  it('un admin cambia roles pero no perfiles ajenos', async () => {
    await assertSucceeds(updateDoc(doc(db('ana'), 'households/h1/members/bea'), { role: 'admin' }))
    await assertFails(updateDoc(doc(db('ana'), 'households/h1/members/bea'), { note: 'x' }))
  })

  it('un admin saca a alguien; un miembro no', async () => {
    await assertFails(deleteDoc(doc(db('bea'), 'households/h1/members/ana')))
    await assertSucceeds(deleteDoc(doc(db('ana'), 'households/h1/members/bea')))
  })

  it('cualquiera puede salir', async () => {
    const d = db('bea')
    const b = writeBatch(d)
    b.set(doc(d, 'users/bea'), { householdId: null })
    b.delete(doc(d, 'households/h1/members/bea'))
    await assertSucceeds(b.commit())
  })

  it('solo un admin renombra el hogar', async () => {
    await assertFails(updateDoc(doc(db('bea'), 'households/h1'), { name: 'Mío' }))
    await assertSucceeds(updateDoc(doc(db('ana'), 'households/h1'), { name: 'Casa nueva' }))
  })
})

describe('invitaciones', () => {
  const invite = (by: string) => ({
    householdName: 'Casa',
    createdBy: by,
    createdAt: Timestamp.now(),
    expiresAt: Timestamp.fromMillis(Date.now() + 864e5),
    revoked: false,
  })

  it('solo los admins crean y anulan', async () => {
    await assertFails(setDoc(doc(db('bea'), 'households/h1/invites/x'), invite('bea')))
    await assertSucceeds(setDoc(doc(db('ana'), 'households/h1/invites/x'), invite('ana')))
    await assertFails(updateDoc(doc(db('bea'), 'households/h1/invites/ok'), { revoked: true }))
    await assertSucceeds(updateDoc(doc(db('ana'), 'households/h1/invites/ok'), { revoked: true }))
  })

  it('una invitación anulada no se puede reactivar', async () => {
    await assertFails(updateDoc(doc(db('ana'), 'households/h1/invites/off'), { revoked: false }))
  })
})
