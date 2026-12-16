/**
 * Interfaces de la capa de datos. La UI solo conoce estas interfaces;
 * Firebase y el modo demo son implementaciones intercambiables.
 */
import type {
  AppUser,
  CalendarEvent,
  EventInput,
  GoogleCalendar,
  GoogleEvent,
  GoogleEventBody,
  GoogleStatus,
  SyncedGoogleEvent,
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
} from './types'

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

/** Listas de la compra. `watchLists` devuelve las del hogar y mis personales. */
export interface ListRepository {
  watchLists(householdId: string, uid: string, cb: (lists: ShoppingList[]) => void): Unsubscribe
  watchItems(householdId: string, listId: string, cb: (items: ListItem[]) => void): Unsubscribe

  createList(householdId: string, uid: string, input: ListInput): Promise<string>
  updateList(householdId: string, listId: string, patch: Partial<ListInput>): Promise<void>
  /** Borra la lista y todos sus artículos. */
  deleteList(householdId: string, listId: string): Promise<void>

  addItem(householdId: string, listId: string, uid: string, text: string): Promise<void>
  updateItem(householdId: string, listId: string, itemId: string, patch: Partial<Pick<ListItem, 'text' | 'checked' | 'checkedBy'>>): Promise<void>
  deleteItems(householdId: string, listId: string, itemIds: string[]): Promise<void>
}

/** Tareas. `watchTasks` devuelve las del hogar y mis personales. */
export interface TaskRepository {
  watchTasks(householdId: string, uid: string, cb: (tasks: Task[]) => void): Unsubscribe
  createTask(householdId: string, uid: string, input: TaskInput): Promise<string>
  updateTask(householdId: string, taskId: string, patch: Partial<TaskInput & TaskState>): Promise<void>
  deleteTask(householdId: string, taskId: string): Promise<void>
}

/** Eventos del calendario. `watchEvents` devuelve los del hogar y mis personales. */
export interface EventRepository {
  watchEvents(householdId: string, uid: string, cb: (events: CalendarEvent[]) => void): Unsubscribe
  createEvent(householdId: string, uid: string, input: EventInput): Promise<string>
  updateEvent(householdId: string, eventId: string, patch: Partial<EventInput>): Promise<void>
  deleteEvent(householdId: string, eventId: string): Promise<void>
}

/** Menú semanal: una comida por día y momento. Siempre del hogar. */
export interface MealRepository {
  /** Comidas entre dos días `yyyy-mm-dd`, ambos incluidos. */
  watchMeals(householdId: string, from: string, to: string, cb: (meals: Meal[]) => void): Unsubscribe
  /** Crea o sustituye la comida de ese día y momento. */
  setMeal(householdId: string, uid: string, input: MealInput): Promise<void>
  deleteMeal(householdId: string, date: string, slot: MealSlot): Promise<void>
}

/** Notas rápidas. `watchNotes` devuelve las del hogar y mis personales. */
export interface NoteRepository {
  watchNotes(householdId: string, uid: string, cb: (notes: Note[]) => void): Unsubscribe
  createNote(householdId: string, uid: string, input: NoteInput): Promise<string>
  updateNote(householdId: string, noteId: string, patch: Partial<NoteInput>): Promise<void>
  deleteNote(householdId: string, noteId: string): Promise<void>
}

/**
 * Google Calendar, opcional y por usuario. Habla directamente con la API de Google desde el navegador
 * con un permiso que dura una hora: no hay servidor ni Cloud Functions.
 */
export interface GoogleCalendarService {
  /** Estado de la conexión, en tiempo real. */
  onStatusChanged(cb: (status: GoogleStatus) => void): Unsubscribe
  /** Pide permiso a Google (abre una ventana). Debe llamarse al tocar un botón. */
  connect(email: string): Promise<void>
  disconnect(): Promise<void>
  listCalendars(): Promise<GoogleCalendar[]>
  /** Eventos entre dos días `yyyy-mm-dd` (incluidos) de los calendarios indicados, sin los copiados por HomeSync. */
  listEvents(calendars: GoogleCalendar[], from: string, to: string): Promise<GoogleEvent[]>
  /** Eventos que HomeSync copió a ese calendario desde este hogar. */
  listSynced(calendarId: string, householdId: string): Promise<SyncedGoogleEvent[]>
  /** Crea o actualiza un evento con su id fijo. */
  putEvent(calendarId: string, body: GoogleEventBody, exists: boolean): Promise<void>
  deleteEvent(calendarId: string, eventId: string): Promise<void>
}

/** Error de Google con un motivo que la interfaz sabe explicar. */
export class GoogleCalendarError extends Error {
  reason: 'expired' | 'api-disabled' | 'no-permission' | 'other'
  /** Código HTTP, si lo hubo. */
  status?: number
  constructor(reason: GoogleCalendarError['reason'], message?: string, status?: number) {
    super(message ?? reason)
    this.reason = reason
    this.status = status
  }
}

export interface DataBackend {
  kind: 'firebase' | 'demo'
  auth: AuthService
  households: HouseholdRepository
  lists: ListRepository
  tasks: TaskRepository
  events: EventRepository
  meals: MealRepository
  notes: NoteRepository
  /** null si Google Calendar no está activado en este despliegue. */
  google: GoogleCalendarService | null
}
