/**
 * Tests de las reglas de Firestore. Se ejecutan contra el emulador:
 *   npm run test:rules
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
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
    // Listas y tareas: una del hogar y una personal de Ana.
    await setDoc(doc(d, 'households/h1/lists/casa'), list('ana', 'household'))
    await setDoc(doc(d, 'households/h1/lists/ana'), list('ana', 'personal'))
    await setDoc(doc(d, 'households/h1/lists/casa/items/leche'), item('ana'))
    await setDoc(doc(d, 'households/h1/lists/ana/items/regalo'), item('ana'))
    await setDoc(doc(d, 'households/h1/tasks/basura'), task('ana', 'household'))
    await setDoc(doc(d, 'households/h1/tasks/medico'), task('ana', 'personal'))
    // Eventos: uno del hogar y uno personal de Ana. Una comida del menú.
    await setDoc(doc(d, 'households/h1/events/cena'), event('ana', 'household'))
    await setDoc(doc(d, 'households/h1/events/dentista'), event('ana', 'personal'))
    await setDoc(doc(d, 'households/h1/meals/2026-12-16_lunch'), { ...meal('ana'), updatedAt: Timestamp.now() })
    // Notas: una del hogar y una personal de Ana.
    await setDoc(doc(d, 'households/h1/notes/wifi'), { ...note('ana', 'household'), createdAt: Timestamp.now(), updatedAt: Timestamp.now() })
    await setDoc(doc(d, 'households/h1/notes/regalo'), { ...note('ana', 'personal'), createdAt: Timestamp.now(), updatedAt: Timestamp.now() })
  })
}

const note = (owner: string, scope: string, extra: Record<string, unknown> = {}) => ({
  text: 'Wifi: pepino123',
  scope,
  ownerId: owner,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  pinned: false,
  color: 'plain',
  ...extra,
})
const list = (owner: string, scope: string) => ({ name: 'Mercadona', store: '', scope, ownerId: owner, createdAt: Timestamp.now() })
const item = (by: string) => ({ text: 'Leche', checked: false, addedBy: by, checkedBy: null, createdAt: Timestamp.now() })
const task = (owner: string, scope: string, extra: Record<string, unknown> = {}) => ({
  title: 'Sacar la basura',
  scope,
  ownerId: owner,
  createdAt: Timestamp.now(),
  assignee: null,
  due: '2026-12-16',
  repeat: null,
  rotation: null,
  done: false,
  doneAt: null,
  doneBy: null,
  lastDoneAt: null,
  lastDoneBy: null,
  ...extra,
})

const event = (owner: string, scope: string, extra: Record<string, unknown> = {}) => ({
  title: 'Cena con amigos',
  scope,
  ownerId: owner,
  createdAt: Timestamp.now(),
  date: '2026-12-18',
  start: '21:00',
  end: null,
  who: [],
  repeat: null,
  note: '',
  ...extra,
})

const meal = (by: string, extra: Record<string, unknown> = {}) => ({
  date: '2026-12-16',
  slot: 'lunch',
  dish: 'Lentejas',
  ingredients: ['lentejas', 'chorizo'],
  cook: null,
  updatedBy: by,
  updatedAt: serverTimestamp(),
  ...extra,
})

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

describe('listas de la compra', () => {
  it('los miembros ven las listas del hogar; los de fuera no', async () => {
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/lists/casa')))
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/lists/casa/items/leche')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/lists/casa')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/lists/casa/items/leche')))
  })

  it('lo personal solo lo ve su dueño, también los artículos', async () => {
    await assertSucceeds(getDoc(doc(db('ana'), 'households/h1/lists/ana/items/regalo')))
    await assertFails(getDoc(doc(db('bea'), 'households/h1/lists/ana')))
    await assertFails(getDoc(doc(db('bea'), 'households/h1/lists/ana/items/regalo')))
    await assertFails(setDoc(doc(db('bea'), 'households/h1/lists/ana/items/x'), item('bea')))
  })

  it('las consultas de la app funcionan', async () => {
    const col = collection(db('bea'), 'households/h1/lists')
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'household'))))
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'personal'), where('ownerId', '==', 'bea'))))
    // Pedirlo todo de golpe incluiría lo personal de otros: se rechaza.
    await assertFails(getDocs(col))
  })

  it('crear lista a mi nombre, no al de otro', async () => {
    await assertSucceeds(setDoc(doc(db('bea'), 'households/h1/lists/n'), list('bea', 'household')))
    await assertFails(setDoc(doc(db('bea'), 'households/h1/lists/m'), list('ana', 'household')))
    await assertFails(setDoc(doc(db('carla'), 'households/h1/lists/c'), list('carla', 'household')))
  })

  it('tachar, apuntar y borrar en una lista del hogar', async () => {
    const d = db('bea')
    await assertSucceeds(updateDoc(doc(d, 'households/h1/lists/casa/items/leche'), { checked: true, checkedBy: 'bea' }))
    await assertSucceeds(setDoc(doc(d, 'households/h1/lists/casa/items/pan'), item('bea')))
    await assertFails(setDoc(doc(d, 'households/h1/lists/casa/items/x'), item('ana')))
    await assertFails(updateDoc(doc(d, 'households/h1/lists/casa/items/leche'), { addedBy: 'bea' }))
    await assertSucceeds(deleteDoc(doc(d, 'households/h1/lists/casa/items/leche')))
  })

  it('solo el dueño pasa una lista del hogar a personal', async () => {
    await assertFails(updateDoc(doc(db('bea'), 'households/h1/lists/casa'), { scope: 'personal' }))
    await assertSucceeds(updateDoc(doc(db('bea'), 'households/h1/lists/casa'), { name: 'Súper' }))
    await assertSucceeds(updateDoc(doc(db('ana'), 'households/h1/lists/casa'), { scope: 'personal' }))
  })
})

describe('tareas', () => {
  it('lo del hogar para los miembros, lo personal para su dueño', async () => {
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/tasks/basura')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/tasks/basura')))
    await assertSucceeds(getDoc(doc(db('ana'), 'households/h1/tasks/medico')))
    await assertFails(getDoc(doc(db('bea'), 'households/h1/tasks/medico')))
    await assertFails(updateDoc(doc(db('bea'), 'households/h1/tasks/medico'), { done: true }))
  })

  it('crear con responsable, repetición y turnos', async () => {
    const t = task('bea', 'household', { assignee: 'ana', repeat: { every: 1, unit: 'week' }, rotation: ['ana', 'bea'] })
    await assertSucceeds(setDoc(doc(db('bea'), 'households/h1/tasks/t1'), t))
  })

  it('el responsable tiene que ser del hogar', async () => {
    await assertFails(setDoc(doc(db('bea'), 'households/h1/tasks/t2'), task('bea', 'household', { assignee: 'carla' })))
  })

  it('una tarea personal no se asigna a otro ni tiene turnos', async () => {
    await assertFails(setDoc(doc(db('bea'), 'households/h1/tasks/t3'), task('bea', 'personal', { assignee: 'ana' })))
    await assertFails(setDoc(doc(db('bea'), 'households/h1/tasks/t4'), task('bea', 'personal', { rotation: ['bea'] })))
    await assertSucceeds(setDoc(doc(db('bea'), 'households/h1/tasks/t5'), task('bea', 'personal', { assignee: 'bea' })))
  })

  it('datos raros se rechazan', async () => {
    const d = db('bea')
    await assertFails(setDoc(doc(d, 'households/h1/tasks/x1'), task('bea', 'household', { due: 'mañana' })))
    await assertFails(setDoc(doc(d, 'households/h1/tasks/x2'), task('bea', 'household', { repeat: { every: 0, unit: 'day' } })))
    await assertFails(setDoc(doc(d, 'households/h1/tasks/x3'), task('bea', 'household', { title: '' })))
    await assertFails(setDoc(doc(d, 'households/h1/tasks/x4'), task('bea', 'household', { puntos: 10 })))
  })

  it('cualquier miembro completa, edita y borra lo del hogar', async () => {
    const d = db('bea')
    await assertSucceeds(
      updateDoc(doc(d, 'households/h1/tasks/basura'), { done: true, doneAt: Timestamp.now(), doneBy: 'bea', lastDoneAt: Timestamp.now(), lastDoneBy: 'bea' }),
    )
    await assertSucceeds(updateDoc(doc(d, 'households/h1/tasks/basura'), { due: null, assignee: 'bea' }))
    await assertFails(updateDoc(doc(d, 'households/h1/tasks/basura'), { ownerId: 'bea' }))
    await assertFails(updateDoc(doc(d, 'households/h1/tasks/basura'), { scope: 'personal' }))
    await assertSucceeds(deleteDoc(doc(d, 'households/h1/tasks/basura')))
  })

  it('las consultas de la app funcionan', async () => {
    const col = collection(db('bea'), 'households/h1/tasks')
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'household'))))
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'personal'), where('ownerId', '==', 'bea'))))
    await assertFails(getDocs(col))
  })
})

describe('eventos del calendario', () => {
  it('lo del hogar para los miembros, lo personal para su dueño', async () => {
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/events/cena')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/events/cena')))
    await assertSucceeds(getDoc(doc(db('ana'), 'households/h1/events/dentista')))
    await assertFails(getDoc(doc(db('bea'), 'households/h1/events/dentista')))
    await assertFails(updateDoc(doc(db('bea'), 'households/h1/events/dentista'), { title: 'X' }))
    await assertFails(deleteDoc(doc(db('bea'), 'households/h1/events/dentista')))
  })

  it('crear con hora, personas, repetición y nota', async () => {
    const e = event('bea', 'household', { start: '17:30', end: '18:15', who: ['ana', 'bea'], repeat: 'year', note: 'Llevar tarta' })
    await assertSucceeds(setDoc(doc(db('bea'), 'households/h1/events/e1'), e))
  })

  it('no a nombre de otro ni desde fuera', async () => {
    await assertFails(setDoc(doc(db('bea'), 'households/h1/events/e2'), event('ana', 'household')))
    await assertFails(setDoc(doc(db('carla'), 'households/h1/events/e3'), event('carla', 'household')))
  })

  it('un evento personal no lleva a otros', async () => {
    await assertFails(setDoc(doc(db('bea'), 'households/h1/events/e4'), event('bea', 'personal', { who: ['ana'] })))
    await assertSucceeds(setDoc(doc(db('bea'), 'households/h1/events/e5'), event('bea', 'personal', { who: ['bea'] })))
  })

  it('datos raros se rechazan', async () => {
    const d = db('bea')
    await assertFails(setDoc(doc(d, 'households/h1/events/x1'), event('bea', 'household', { date: 'el jueves' })))
    await assertFails(setDoc(doc(d, 'households/h1/events/x2'), event('bea', 'household', { start: '25:00' })))
    await assertFails(setDoc(doc(d, 'households/h1/events/x3'), event('bea', 'household', { start: '18:00', end: '17:00' })))
    await assertFails(setDoc(doc(d, 'households/h1/events/x4'), event('bea', 'household', { start: null, end: '17:00' })))
    await assertFails(setDoc(doc(d, 'households/h1/events/x5'), event('bea', 'household', { repeat: 'day' })))
    await assertFails(setDoc(doc(d, 'households/h1/events/x6'), event('bea', 'household', { title: '' })))
    await assertFails(setDoc(doc(d, 'households/h1/events/x7'), event('bea', 'household', { color: 'red' })))
  })

  it('cualquier miembro edita y borra lo del hogar; solo el dueño lo hace personal', async () => {
    const d = db('bea')
    await assertSucceeds(updateDoc(doc(d, 'households/h1/events/cena'), { start: '21:30', who: ['bea'] }))
    await assertFails(updateDoc(doc(d, 'households/h1/events/cena'), { scope: 'personal' }))
    await assertFails(updateDoc(doc(d, 'households/h1/events/cena'), { ownerId: 'bea' }))
    await assertSucceeds(updateDoc(doc(db('ana'), 'households/h1/events/cena'), { scope: 'personal', who: [] }))
    await assertSucceeds(deleteDoc(doc(db('ana'), 'households/h1/events/cena')))
  })

  it('las consultas de la app funcionan', async () => {
    const col = collection(db('bea'), 'households/h1/events')
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'household'))))
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'personal'), where('ownerId', '==', 'bea'))))
    await assertFails(getDocs(col))
  })
})

describe('menú semanal', () => {
  it('solo los miembros lo ven', async () => {
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/meals/2026-12-16_lunch')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/meals/2026-12-16_lunch')))
  })

  it('cualquier miembro decide, cambia y quita platos', async () => {
    const d = db('bea')
    await assertSucceeds(setDoc(doc(d, 'households/h1/meals/2026-12-17_dinner'), meal('bea', { date: '2026-12-17', slot: 'dinner', cook: 'ana' })))
    await assertSucceeds(setDoc(doc(d, 'households/h1/meals/2026-12-16_lunch'), meal('bea', { dish: 'Garbanzos' })))
    await assertSucceeds(deleteDoc(doc(d, 'households/h1/meals/2026-12-16_lunch')))
    await assertFails(setDoc(doc(db('carla'), 'households/h1/meals/2026-12-18_lunch'), meal('carla', { date: '2026-12-18' })))
  })

  it('el id tiene que ser día_momento y los datos tienen sentido', async () => {
    const d = db('bea')
    await assertFails(setDoc(doc(d, 'households/h1/meals/otro'), meal('bea')))
    await assertFails(setDoc(doc(d, 'households/h1/meals/2026-12-16_breakfast'), meal('bea', { slot: 'breakfast' })))
    await assertFails(setDoc(doc(d, 'households/h1/meals/2026-12-19_lunch'), meal('bea', { date: '2026-12-19', dish: '' })))
    await assertFails(setDoc(doc(d, 'households/h1/meals/2026-12-19_lunch'), meal('bea', { date: '2026-12-19', cook: 'carla' })))
    await assertFails(setDoc(doc(d, 'households/h1/meals/2026-12-19_lunch'), meal('ana', { date: '2026-12-19' })))
  })

  it('la consulta por semana funciona', async () => {
    const col = collection(db('bea'), 'households/h1/meals')
    await assertSucceeds(getDocs(query(col, where('date', '>=', '2026-12-14'), where('date', '<=', '2026-12-20'))))
  })
})

describe('notas rápidas', () => {
  it('lo del hogar para los miembros, lo personal para su dueño', async () => {
    await assertSucceeds(getDoc(doc(db('bea'), 'households/h1/notes/wifi')))
    await assertFails(getDoc(doc(db('carla'), 'households/h1/notes/wifi')))
    await assertSucceeds(getDoc(doc(db('ana'), 'households/h1/notes/regalo')))
    await assertFails(getDoc(doc(db('bea'), 'households/h1/notes/regalo')))
  })

  it('crear del hogar o personal, fijada y con color', async () => {
    const d = db('bea')
    await assertSucceeds(setDoc(doc(d, 'households/h1/notes/n1'), note('bea', 'household', { pinned: true, color: 'sage' })))
    await assertSucceeds(setDoc(doc(d, 'households/h1/notes/n2'), note('bea', 'personal')))
  })

  it('no a nombre de otro ni desde fuera', async () => {
    await assertFails(setDoc(doc(db('bea'), 'households/h1/notes/n3'), note('ana', 'household')))
    await assertFails(setDoc(doc(db('carla'), 'households/h1/notes/n4'), note('carla', 'household')))
  })

  it('datos raros se rechazan', async () => {
    const d = db('bea')
    await assertFails(setDoc(doc(d, 'households/h1/notes/x1'), note('bea', 'household', { text: '' })))
    await assertFails(setDoc(doc(d, 'households/h1/notes/x2'), note('bea', 'household', { text: 'a'.repeat(501) })))
    await assertFails(setDoc(doc(d, 'households/h1/notes/x3'), note('bea', 'household', { color: 'red' })))
    await assertFails(setDoc(doc(d, 'households/h1/notes/x4'), note('bea', 'household', { pinned: 'sí' })))
    await assertFails(setDoc(doc(d, 'households/h1/notes/x5'), note('bea', 'shared')))
    await assertFails(setDoc(doc(d, 'households/h1/notes/x6'), note('bea', 'household', { title: 'extra' })))
    await assertFails(setDoc(doc(d, 'households/h1/notes/x7'), note('bea', 'household', { updatedAt: Timestamp.fromMillis(0) })))
  })

  it('cualquier miembro edita, fija y borra lo del hogar; solo el dueño la hace personal', async () => {
    const d = db('bea')
    await assertSucceeds(updateDoc(doc(d, 'households/h1/notes/wifi'), { pinned: true, updatedAt: serverTimestamp() }))
    await assertSucceeds(updateDoc(doc(d, 'households/h1/notes/wifi'), { text: 'Wifi: nueva', color: 'butter', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(d, 'households/h1/notes/wifi'), { scope: 'personal', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(d, 'households/h1/notes/wifi'), { ownerId: 'bea', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(d, 'households/h1/notes/regalo'), { pinned: true, updatedAt: serverTimestamp() }))
    await assertSucceeds(updateDoc(doc(db('ana'), 'households/h1/notes/wifi'), { scope: 'personal', updatedAt: serverTimestamp() }))
    await assertFails(deleteDoc(doc(d, 'households/h1/notes/wifi')))
    await assertSucceeds(deleteDoc(doc(db('ana'), 'households/h1/notes/wifi')))
  })

  it('las consultas de la app funcionan', async () => {
    const col = collection(db('bea'), 'households/h1/notes')
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'household'))))
    await assertSucceeds(getDocs(query(col, where('scope', '==', 'personal'), where('ownerId', '==', 'bea'))))
    await assertFails(getDocs(col))
  })
})
