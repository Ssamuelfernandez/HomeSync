/**
 * Lógica pura de las tareas: fechas, repetición, turnos y agrupación.
 * Las fechas de las tareas son claves `yyyy-mm-dd` en hora local, así no hay líos de zona horaria.
 */
import type { Member, Repeat, Scope, Task, TaskState } from '../data/types'
import { addDays, startOfDay } from './dates'

/* ---------- Claves de día ---------- */

const pad = (n: number) => String(n).padStart(2, '0')

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isDayKey(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
}

/* ---------- Repetición ---------- */

function daysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate()
}

export function addInterval(key: string, repeat: Repeat): string {
  const d = fromKey(key)
  const every = Math.max(1, Math.floor(repeat.every))
  if (repeat.unit === 'day') return dayKey(addDays(d, every))
  if (repeat.unit === 'week') return dayKey(addDays(d, every * 7))
  // Mes: mismo día del mes, o el último si no existe (31 → 28/30).
  const y = d.getFullYear()
  const m = d.getMonth() + every
  const target = new Date(y, m, 1)
  const day = Math.min(d.getDate(), daysInMonth(target.getFullYear(), target.getMonth()))
  return dayKey(new Date(target.getFullYear(), target.getMonth(), day))
}

/**
 * Siguiente fecha de una tarea repetida al hacerla. Mantiene el ritmo (mismo día de la semana o del mes)
 * y nunca cae en el pasado ni hoy: si llevaba días atrasada, salta a la próxima fecha futura.
 */
export function nextDue(task: Pick<Task, 'due' | 'repeat'>, today: string): string | null {
  if (!task.repeat) return task.due
  let next = addInterval(task.due ?? today, task.repeat)
  for (let i = 0; next <= today && i < 2000; i++) next = addInterval(next, task.repeat)
  return next
}

/** ¿Cae una tarea repetida en `key`, contando desde su próxima fecha? */
export function repeatsOn(task: Pick<Task, 'due' | 'repeat'>, key: string): boolean {
  if (!task.repeat || !task.due || key < task.due) return false
  let cur = task.due
  for (let i = 0; cur < key && i < 400; i++) cur = addInterval(cur, task.repeat)
  return cur === key
}

/* ---------- Turnos ---------- */

/** Siguiente en los turnos, saltando a quien ya no esté en el hogar. */
export function nextAssignee(rotation: string[], current: string | null, memberUids: string[]): string | null {
  const active = rotation.filter((uid) => memberUids.includes(uid))
  if (active.length === 0) return current
  const i = current ? active.indexOf(current) : -1
  return active[(i + 1) % active.length]
}

/* ---------- Completar y deshacer ---------- */

export function stateOf(t: Task): TaskState {
  return {
    done: t.done,
    doneAt: t.doneAt,
    doneBy: t.doneBy,
    lastDoneAt: t.lastDoneAt,
    lastDoneBy: t.lastDoneBy,
    due: t.due,
    assignee: t.assignee,
  }
}

/** Cambios al marcar una tarea como hecha. Las repetidas no se cierran: pasan a la siguiente fecha. */
export function completeTask(t: Task, uid: string, memberUids: string[], now = new Date()): TaskState {
  const today = dayKey(now)
  if (t.repeat) {
    return {
      done: false,
      doneAt: null,
      doneBy: null,
      lastDoneAt: now,
      lastDoneBy: uid,
      due: nextDue(t, today),
      assignee: t.rotation?.length ? nextAssignee(t.rotation, t.assignee, memberUids) : t.assignee,
    }
  }
  return { ...stateOf(t), done: true, doneAt: now, doneBy: uid, lastDoneAt: now, lastDoneBy: uid }
}

export function reopenTask(): Partial<TaskState> {
  return { done: false, doneAt: null, doneBy: null }
}

/* ---------- Qué se ve ---------- */

/**
 * Filtra según el selector Hogar · Mío.
 * - Hogar: lo del hogar.
 * - Mío: lo personal mío y lo del hogar que me toca.
 * Si el selector está oculto (vives solo), se ve todo.
 */
export function tasksInScope(tasks: Task[], scope: Scope, me: string, showToggle: boolean): Task[] {
  if (!showToggle) return tasks.filter((t) => t.scope === 'household' || t.ownerId === me)
  if (scope === 'household') return tasks.filter((t) => t.scope === 'household')
  return tasks.filter((t) => (t.scope === 'personal' && t.ownerId === me) || (t.scope === 'household' && t.assignee === me))
}

const sameDay = (d: Date | null, key: string) => d !== null && dayKey(d) === key

export type Bucket = 'overdue' | 'today' | 'upcoming' | 'someday' | 'done'

export function bucketOf(t: Task, today: string): Bucket {
  // Lo hecho hoy sigue en su sitio, tachado, hasta mañana.
  if (t.done) return sameDay(t.doneAt, today) ? 'today' : 'done'
  if (!t.due) return 'someday'
  if (t.due < today) return 'overdue'
  if (t.due === today) return 'today'
  return 'upcoming'
}

export const BUCKET_ORDER: Bucket[] = ['overdue', 'today', 'upcoming', 'someday', 'done']

export function groupTasks(tasks: Task[], today: string): Record<Bucket, Task[]> {
  const groups: Record<Bucket, Task[]> = { overdue: [], today: [], upcoming: [], someday: [], done: [] }
  for (const t of tasks) groups[bucketOf(t, today)].push(t)
  const byDue = (a: Task, b: Task) => (a.due ?? '').localeCompare(b.due ?? '') || a.createdAt.getTime() - b.createdAt.getTime()
  groups.overdue.sort(byDue)
  groups.today.sort((a, b) => Number(a.done) - Number(b.done) || byDue(a, b))
  groups.upcoming.sort(byDue)
  groups.someday.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  groups.done.sort((a, b) => (b.doneAt?.getTime() ?? 0) - (a.doneAt?.getTime() ?? 0))
  return groups
}

export type DayRowKind = 'overdue' | 'due' | 'projected' | 'done'

export interface DayRow {
  task: Task
  kind: DayRowKind
}

/** Tareas de un día para la pantalla Hoy. Hoy incluye las atrasadas y lo que ya se hizo hoy. */
export function tasksForDay(tasks: Task[], key: string, today: string): DayRow[] {
  const rows: DayRow[] = []
  for (const t of tasks) {
    const doneThatDay = t.done ? sameDay(t.doneAt, key) : sameDay(t.lastDoneAt, key) && t.due !== key
    if (doneThatDay && key <= today) rows.push({ task: t, kind: 'done' })
    else if (t.done || !t.due) continue
    else if (key === today && t.due < today) rows.push({ task: t, kind: 'overdue' })
    else if (key >= today && t.due === key) rows.push({ task: t, kind: 'due' })
    else if (key > today && repeatsOn(t, key)) rows.push({ task: t, kind: 'projected' })
  }
  const order: Record<DayRowKind, number> = { overdue: 0, due: 1, projected: 2, done: 3 }
  return rows.sort((a, b) => order[a.kind] - order[b.kind] || (a.task.due ?? '').localeCompare(b.task.due ?? ''))
}

/** Cuántas tareas pendientes hay cada día (para los puntos de las píldoras). */
export function pendingCountByDay(tasks: Task[], days: Date[], today: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const d of days) {
    const key = dayKey(d)
    if (key < today) continue
    const n = tasksForDay(tasks, key, today).filter((r) => r.kind !== 'done').length
    if (n) out[key] = n
  }
  return out
}

/* ---------- Textos ---------- */

const UNIT_LABEL: Record<Repeat['unit'], [string, string]> = {
  day: ['día', 'días'],
  week: ['semana', 'semanas'],
  month: ['mes', 'meses'],
}

export function repeatLabel(r: Repeat): string {
  const [one, many] = UNIT_LABEL[r.unit]
  return r.every === 1 ? `Cada ${one}` : `Cada ${r.every} ${many}`
}

export function dueLabel(key: string, today: string): string {
  if (key === today) return 'Hoy'
  const t = fromKey(today)
  if (key === dayKey(addDays(t, 1))) return 'Mañana'
  if (key === dayKey(addDays(t, -1))) return 'Ayer'
  const d = fromKey(key)
  const opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }
  if (d.getFullYear() !== t.getFullYear()) opts.year = 'numeric'
  return new Intl.DateTimeFormat('es-ES', opts).format(d).replace(/\./g, '')
}

/** Como `dueLabel`, pero con el nombre del día si cae en la próxima semana: "Jueves". */
export function comingLabel(key: string, today: string): string {
  const days = Math.round((fromKey(key).getTime() - fromKey(today).getTime()) / 864e5)
  if (days < 2 || days > 6) return dueLabel(key, today)
  const name = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(fromKey(key))
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/**
 * La frase de debajo del título de una tarea: "Cada día, por turnos", "Jueves, cada semana"…
 * `late` indica que va con retraso, para pintarla en rojo.
 */
export function taskDetail(
  t: Task,
  { today, members, me, done, showDue }: { today: string; members: Member[]; me: string; done: boolean; showDue: boolean },
): { text: string; late: boolean } {
  if (done) {
    const by = memberName(members, t.done ? t.doneBy : t.lastDoneBy, me)
    return { text: by && members.length > 1 ? `Hecha por ${by}` : '', late: false }
  }
  if (t.due && t.due < today) {
    const day = dueLabel(t.due, today)
    return { text: day === 'Ayer' ? 'Era para ayer' : `Era para el ${day}`, late: true }
  }
  const parts: string[] = []
  if (showDue && t.due) parts.push(comingLabel(t.due, today))
  // Si hay que elegir, los turnos dicen más que la repetición (solo hay turnos si se repite).
  if (t.repeat && !(parts.length && t.rotation?.length)) parts.push(repeatLabel(t.repeat))
  if (t.rotation?.length) parts.push('por turnos')
  if (t.scope === 'personal' && members.length > 1) parts.push('solo la ves tú')
  const text = parts.map((p, i) => (i ? p.charAt(0).toLowerCase() + p.slice(1) : p.charAt(0).toUpperCase() + p.slice(1))).join(', ')
  return { text, late: false }
}

/** "hoy", "ayer", "hace 3 días", "el 2 dic". */
export function agoLabel(d: Date, now = new Date()): string {
  const days = Math.round((startOfDay(now).getTime() - startOfDay(d).getTime()) / 864e5)
  if (days <= 0) return 'hoy'
  if (days === 1) return 'ayer'
  if (days < 7) return `hace ${days} días`
  return `el ${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace(/\./g, '')}`
}

export function memberName(members: Member[], uid: string | null, me: string): string | null {
  if (!uid) return null
  if (uid === me) return 'ti'
  return members.find((m) => m.uid === uid)?.displayName ?? null
}
