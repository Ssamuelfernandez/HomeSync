/**
 * Backend de demostración: guarda todo en localStorage de este navegador.
 * Sirve para probar la interfaz sin Firebase. No se comparte entre dispositivos.
 */
import { inviteExpiry } from '../../logic/invites'
import { newMember, nextFreeColor } from '../../logic/members'
import { mealId } from '../../logic/meals'
import { seedDemo } from './seed'
import type { AuthService, EventRepository, HouseholdRepository, ListRepository, MealRepository, NoteRepository, TaskRepository } from '../ports'
import type {
  AppUser,
  CalendarEvent,
  EventInput,
  Meal,
  MealInput,
  MealSlot,
  Note,
  NoteInput,
  Household,
  Invite,
  ListInput,
  ListItem,
  Member,
  ProfilePatch,
  Role,
  ShoppingList,
  Task,
  TaskInput,
  TaskState,
} from '../types'

const KEY = 'homesync-demo'

export interface DemoState {
  session: AppUser | null
  users: Record<string, { householdId: string | null }>
  households: Record<string, Household>
  members: Record<string, Record<string, Member>>
  invites: Record<string, Record<string, Invite>>
  /** Por hogar. */
  lists: Record<string, Record<string, ShoppingList>>
  /** Por lista. */
  items: Record<string, Record<string, ListItem>>
  /** Por hogar. */
  tasks: Record<string, Record<string, Task>>
  /** Por hogar. */
  events: Record<string, Record<string, CalendarEvent>>
  /** Por hogar; clave `${date}_${slot}`. */
  meals: Record<string, Record<string, Meal>>
  /** Por hogar. */
  notes: Record<string, Record<string, Note>>
}

const empty = (): DemoState => ({
  session: null,
  users: {},
  households: {},
  members: {},
  invites: {},
  lists: {},
  items: {},
  tasks: {},
  events: {},
  meals: {},
  notes: {},
})

const DATE_KEYS = new Set(['createdAt', 'joinedAt', 'expiresAt', 'doneAt', 'lastDoneAt', 'updatedAt'])

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY)
    // La demo pública arranca con un hogar de ejemplo; la demo local, vacía.
    if (!raw) return import.meta.env.VITE_DEMO_SEED === 'true' ? seedDemo() : empty()
    return { ...empty(), ...JSON.parse(raw, (k, v) => (DATE_KEYS.has(k) && typeof v === 'string' ? new Date(v) : v)) }
  } catch {
    return empty()
  }
}

let state = load()
const listeners = new Set<() => void>()

function commit(mutate: (s: DemoState) => void) {
  const next = structuredClone(state)
  mutate(next)
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

// Cambios desde otra pestaña.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  state = load()
  listeners.forEach((l) => l())
})

function watch<T>(select: (s: DemoState) => T, cb: (v: T) => void) {
  let last = ''
  const run = () => {
    const v = select(state)
    const json = JSON.stringify(v)
    if (json === last) return
    last = json
    cb(v)
  }
  listeners.add(run)
  queueMicrotask(run)
  return () => {
    listeners.delete(run)
  }
}

const id = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8)
const delay = () => new Promise((r) => setTimeout(r, 150))

export class DemoAuthService implements AuthService {
  onUserChanged(cb: (u: AppUser | null) => void) {
    return watch((s) => s.session, cb)
  }

  async signInWithGoogle() {
    await delay()
    const user: AppUser = { uid: 'demo-yo', displayName: 'Alex Romero', email: 'demo@homesync.local', photoURL: null }
    commit((s) => {
      s.session = user
      s.users[user.uid] ??= { householdId: null }
    })
  }

  async signOut() {
    commit((s) => {
      s.session = null
    })
  }
}

export class DemoHouseholdRepository implements HouseholdRepository {
  watchUserHousehold(uid: string, cb: (h: string | null) => void) {
    return watch((s) => s.users[uid]?.householdId ?? null, cb)
  }

  watchHousehold(hid: string, cb: (h: Household | null) => void) {
    return watch((s) => (s.members[hid]?.[s.session?.uid ?? ''] ? (s.households[hid] ?? null) : null), cb)
  }

  watchMembers(hid: string, cb: (m: Member[]) => void) {
    return watch((s) => Object.values(s.members[hid] ?? {}), cb)
  }

  watchInvites(hid: string, cb: (i: Invite[]) => void) {
    return watch(
      (s) =>
        Object.values(s.invites[hid] ?? {})
          .filter((i) => !i.revoked)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
      cb,
    )
  }

  async createHousehold(user: AppUser, name: string) {
    await delay()
    const hid = id()
    commit((s) => {
      s.households[hid] = { id: hid, name: name.trim(), createdBy: user.uid, createdAt: new Date() }
      s.members[hid] = { [user.uid]: newMember(user, 'admin', []) }
      s.users[user.uid] = { householdId: hid }
    })
    return hid
  }

  async renameHousehold(hid: string, name: string) {
    commit((s) => {
      s.households[hid].name = name.trim()
    })
  }

  async createInvite(hid: string, createdBy: string) {
    await delay()
    const invite: Invite = {
      id: id(),
      householdId: hid,
      householdName: state.households[hid]?.name ?? 'Hogar',
      createdBy,
      createdAt: new Date(),
      expiresAt: inviteExpiry(),
      revoked: false,
    }
    commit((s) => {
      s.invites[hid] = { ...s.invites[hid], [invite.id]: invite }
    })
    return invite
  }

  async revokeInvite(hid: string, inviteId: string) {
    commit((s) => {
      const inv = s.invites[hid]?.[inviteId]
      if (inv) inv.revoked = true
    })
  }

  async getInvite(hid: string, inviteId: string) {
    await delay()
    return state.invites[hid]?.[inviteId] ?? null
  }

  async joinWithInvite(user: AppUser, invite: Invite) {
    await delay()
    commit((s) => {
      const members = (s.members[invite.householdId] ??= {})
      members[user.uid] ??= { ...newMember(user, 'member', []), color: nextFreeColor(Object.values(members)) }
      s.users[user.uid] = { householdId: invite.householdId }
    })
  }

  async updateProfile(hid: string, uid: string, patch: ProfilePatch) {
    commit((s) => {
      Object.assign(s.members[hid][uid], patch)
    })
  }

  async setRole(hid: string, uid: string, role: Role) {
    commit((s) => {
      s.members[hid][uid].role = role
    })
  }

  async removeMember(hid: string, uid: string) {
    commit((s) => {
      delete s.members[hid][uid]
    })
  }

  async leaveHousehold(hid: string, uid: string) {
    commit((s) => {
      delete s.members[hid][uid]
      s.users[uid] = { householdId: null }
    })
  }

  async clearUserHousehold(uid: string) {
    commit((s) => {
      s.users[uid] = { householdId: null }
    })
  }
}

/** Lo del hogar y lo personal mío, como en las reglas de Firestore. */
const visible = <T extends { scope: string; ownerId: string }>(x: T) => x.scope === 'household' || x.ownerId === state.session?.uid

export class DemoListRepository implements ListRepository {
  watchLists(hid: string, _uid: string, cb: (l: ShoppingList[]) => void) {
    return watch(
      (s) =>
        Object.values(s.lists[hid] ?? {})
          .filter(visible)
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
      cb,
    )
  }

  watchItems(_hid: string, listId: string, cb: (i: ListItem[]) => void) {
    return watch((s) => Object.values(s.items[listId] ?? {}), cb)
  }

  async createList(hid: string, uid: string, input: ListInput) {
    const list: ShoppingList = { id: id(), name: input.name.trim(), store: input.store.trim(), scope: input.scope, ownerId: uid, createdAt: new Date() }
    commit((s) => {
      s.lists[hid] = { ...s.lists[hid], [list.id]: list }
    })
    return list.id
  }

  async updateList(hid: string, listId: string, patch: Partial<ListInput>) {
    commit((s) => {
      Object.assign(s.lists[hid][listId], patch)
    })
  }

  async deleteList(hid: string, listId: string) {
    commit((s) => {
      delete s.lists[hid][listId]
      delete s.items[listId]
    })
  }

  async addItem(_hid: string, listId: string, uid: string, text: string) {
    const item: ListItem = { id: id(), text: text.trim(), checked: false, addedBy: uid, checkedBy: null, createdAt: new Date() }
    commit((s) => {
      s.items[listId] = { ...s.items[listId], [item.id]: item }
    })
  }

  async updateItem(_hid: string, listId: string, itemId: string, patch: Partial<Pick<ListItem, 'text' | 'checked' | 'checkedBy'>>) {
    commit((s) => {
      const it = s.items[listId]?.[itemId]
      if (it) Object.assign(it, patch)
    })
  }

  async deleteItems(_hid: string, listId: string, itemIds: string[]) {
    commit((s) => {
      for (const i of itemIds) delete s.items[listId]?.[i]
    })
  }
}

export class DemoTaskRepository implements TaskRepository {
  watchTasks(hid: string, _uid: string, cb: (t: Task[]) => void) {
    return watch((s) => Object.values(s.tasks[hid] ?? {}).filter(visible), cb)
  }

  async createTask(hid: string, uid: string, input: TaskInput) {
    const task: Task = {
      ...input,
      title: input.title.trim(),
      id: id(),
      ownerId: uid,
      createdAt: new Date(),
      done: false,
      doneAt: null,
      doneBy: null,
      lastDoneAt: null,
      lastDoneBy: null,
    }
    commit((s) => {
      s.tasks[hid] = { ...s.tasks[hid], [task.id]: task }
    })
    return task.id
  }

  async updateTask(hid: string, taskId: string, patch: Partial<TaskInput & TaskState>) {
    commit((s) => {
      const t = s.tasks[hid]?.[taskId]
      if (t) Object.assign(t, patch)
    })
  }

  async deleteTask(hid: string, taskId: string) {
    commit((s) => {
      delete s.tasks[hid]?.[taskId]
    })
  }
}

export class DemoEventRepository implements EventRepository {
  watchEvents(hid: string, _uid: string, cb: (e: CalendarEvent[]) => void) {
    return watch((s) => Object.values(s.events[hid] ?? {}).filter(visible), cb)
  }

  async createEvent(hid: string, uid: string, input: EventInput) {
    const ev: CalendarEvent = { ...input, title: input.title.trim(), note: input.note.trim(), id: id(), ownerId: uid, createdAt: new Date() }
    commit((s) => {
      s.events[hid] = { ...s.events[hid], [ev.id]: ev }
    })
    return ev.id
  }

  async updateEvent(hid: string, eventId: string, patch: Partial<EventInput>) {
    commit((s) => {
      const e = s.events[hid]?.[eventId]
      if (e) Object.assign(e, patch)
    })
  }

  async deleteEvent(hid: string, eventId: string) {
    commit((s) => {
      delete s.events[hid]?.[eventId]
    })
  }
}

export class DemoMealRepository implements MealRepository {
  watchMeals(hid: string, from: string, to: string, cb: (m: Meal[]) => void) {
    return watch((s) => Object.values(s.meals[hid] ?? {}).filter((m) => m.date >= from && m.date <= to), cb)
  }

  async setMeal(hid: string, uid: string, input: MealInput) {
    const meal: Meal = { ...input, dish: input.dish.trim(), id: mealId(input.date, input.slot), updatedBy: uid }
    commit((s) => {
      s.meals[hid] = { ...s.meals[hid], [meal.id]: meal }
    })
  }

  async deleteMeal(hid: string, date: string, slot: MealSlot) {
    commit((s) => {
      delete s.meals[hid]?.[mealId(date, slot)]
    })
  }
}

export class DemoNoteRepository implements NoteRepository {
  watchNotes(hid: string, _uid: string, cb: (n: Note[]) => void) {
    return watch((s) => Object.values(s.notes[hid] ?? {}).filter(visible), cb)
  }

  async createNote(hid: string, uid: string, input: NoteInput) {
    const now = new Date()
    const note: Note = { ...input, text: input.text.trim(), id: id(), ownerId: uid, createdAt: now, updatedAt: now }
    commit((s) => {
      s.notes[hid] = { ...s.notes[hid], [note.id]: note }
    })
    return note.id
  }

  async updateNote(hid: string, noteId: string, patch: Partial<NoteInput>) {
    commit((s) => {
      const n = s.notes[hid]?.[noteId]
      if (n) Object.assign(n, patch, patch.text !== undefined ? { text: patch.text.trim() } : {}, { updatedAt: new Date() })
    })
  }

  async deleteNote(hid: string, noteId: string) {
    commit((s) => {
      delete s.notes[hid]?.[noteId]
    })
  }
}
