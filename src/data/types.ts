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

/* ---------- Listas de la compra ---------- */

export interface ShoppingList {
  id: string
  name: string
  /** Tienda o lugar, opcional ("Mercadona", "Farmacia"). */
  store: string
  scope: Scope
  ownerId: string
  createdAt: Date
}

export interface ListItem {
  id: string
  text: string
  checked: boolean
  addedBy: string
  checkedBy: string | null
  createdAt: Date
}

export type ListInput = Pick<ShoppingList, 'name' | 'store' | 'scope'>

/* ---------- Tareas ---------- */

export type RepeatUnit = 'day' | 'week' | 'month'

export interface Repeat {
  every: number
  unit: RepeatUnit
}

export interface Task {
  id: string
  title: string
  scope: Scope
  ownerId: string
  createdAt: Date
  /** Responsable (uid) o null si es de cualquiera. */
  assignee: string | null
  /** Fecha `yyyy-mm-dd` o null si es "sin prisa". */
  due: string | null
  repeat: Repeat | null
  /** Turnos: uids en orden. null si no hay turnos. */
  rotation: string[] | null
  done: boolean
  doneAt: Date | null
  doneBy: string | null
  lastDoneAt: Date | null
  lastDoneBy: string | null
}

/** Lo que se elige al crear o editar una tarea. */
export type TaskInput = Pick<Task, 'title' | 'scope' | 'assignee' | 'due' | 'repeat' | 'rotation'>

/** Cambios de estado al completar o deshacer. */
export type TaskState = Pick<Task, 'done' | 'doneAt' | 'doneBy' | 'lastDoneAt' | 'lastDoneBy' | 'due' | 'assignee'>

/* ---------- Calendario ---------- */

export type EventRepeatUnit = 'week' | 'month' | 'year'

export interface CalendarEvent {
  id: string
  title: string
  scope: Scope
  ownerId: string
  createdAt: Date
  /** Día `yyyy-mm-dd`. */
  date: string
  /** Hora `HH:MM` o null si es todo el día. */
  start: string | null
  /** Hora `HH:MM` o null. Solo si hay inicio. */
  end: string | null
  /** Quién va (uids). Vacío = todo el hogar. */
  who: string[]
  /** Repetición: cada semana, mes o año (cumpleaños). null si no se repite. */
  repeat: EventRepeatUnit | null
  note: string
}

export type EventInput = Pick<CalendarEvent, 'title' | 'scope' | 'date' | 'start' | 'end' | 'who' | 'repeat' | 'note'>

/* ---------- Menú semanal ---------- */

export type MealSlot = 'lunch' | 'dinner'

export interface Meal {
  /** `${date}_${slot}` */
  id: string
  date: string
  slot: MealSlot
  dish: string
  ingredients: string[]
  /** Quién cocina (uid) o null. */
  cook: string | null
  updatedBy: string
}

export type MealInput = Pick<Meal, 'date' | 'slot' | 'dish' | 'ingredients' | 'cook'>

/* ---------- Notas rápidas ---------- */

/** Color de fondo de una nota. 'plain' es blanco. */
export type NoteColor = 'plain' | 'sage' | 'sand' | 'rose' | 'sky' | 'butter'

export interface Note {
  id: string
  text: string
  scope: Scope
  ownerId: string
  createdAt: Date
  updatedAt: Date
  /** Fijada arriba del tablero y en Hoy. */
  pinned: boolean
  color: NoteColor
}

export type NoteInput = Pick<Note, 'text' | 'scope' | 'pinned' | 'color'>

/* ---------- Google Calendar (opcional) ---------- */

/** Un calendario de la cuenta de Google del usuario. */
export interface GoogleCalendar {
  id: string
  name: string
  /** Color del calendario en Google, en hex. */
  color: string
  primary: boolean
  /** Si el usuario puede crear eventos en él (dueño o editor). */
  writable: boolean
}

/** Un evento de Google para mostrar (solo lectura). Las repeticiones ya vienen desplegadas. */
export interface GoogleEvent {
  id: string
  calendarId: string
  title: string
  /** Primer día `yyyy-mm-dd`. */
  date: string
  /** Último día `yyyy-mm-dd`, incluido (igual a `date` si es de un día). */
  endDate: string
  /** Hora `HH:MM` o null si es todo el día. */
  start: string | null
  end: string | null
  color: string
  /** Enlace para abrirlo en Google Calendar. */
  link: string | null
}

/** Cuerpo de un evento tal como se envía a la API de Google Calendar. */
export interface GoogleEventBody {
  id: string
  status: 'confirmed'
  summary: string
  description: string
  start: { date: string } | { dateTime: string; timeZone: string }
  end: { date: string } | { dateTime: string; timeZone: string }
  recurrence?: string[]
  extendedProperties: { private: Record<string, string> }
}

/** Un evento que HomeSync ya copió a Google: lo justo para saber si hay que cambiarlo o borrarlo. */
export interface SyncedGoogleEvent {
  id: string
  /** Huella del contenido que se envió. */
  hash: string
  /** 'household' o el uid del dueño si era personal. */
  owner: string
}

export type GoogleStatus = 'disconnected' | 'connecting' | 'connected' | 'expired'
