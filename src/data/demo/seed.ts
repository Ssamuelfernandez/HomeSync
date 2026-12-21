/**
 * Datos de ejemplo para la demo pública (GitHub Pages).
 *
 * Se cargan solo si la app se compila con `VITE_DEMO_SEED=true` y el navegador aún no tiene
 * datos de la demo. Las fechas son relativas a hoy, así que la demo siempre parece "viva".
 */
import { addDays, weekOf } from '../../logic/dates'
import { mealId } from '../../logic/meals'
import { MEMBER_COLORS } from '../../logic/members'
import { dayKey } from '../../logic/tasks'
import type { CalendarEvent, ListItem, Meal, Member, Note, ShoppingList, Task } from '../types'
import type { DemoState } from './store'

export const DEMO_UID = 'demo-yo'
const HID = 'hogar-demo'
const LUCIA = 'demo-lucia'
const MARCO = 'demo-marco'

export function seedDemo(now = new Date()): DemoState {
  const today = dayKey(now)
  const day = (n: number) => dayKey(addDays(now, n))
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000)

  const member = (uid: string, displayName: string, color: string, avatar: Member['avatar'], role: Member['role'], note: string): Member => ({
    uid,
    displayName,
    color,
    avatar,
    role,
    note,
    joinedAt: ago(40),
  })

  const members: Record<string, Member> = {
    [DEMO_UID]: member(DEMO_UID, 'Alex', MEMBER_COLORS[0], { kind: 'initials', value: 'AR' }, 'admin', 'Llega tarde los jueves'),
    [LUCIA]: member(LUCIA, 'Lucía', MEMBER_COLORS[1], { kind: 'emoji', value: '🌿' }, 'admin', 'Alérgica a los frutos secos'),
    [MARCO]: member(MARCO, 'Marco', MEMBER_COLORS[2], { kind: 'emoji', value: '🎧' }, 'member', 'Teletrabaja lunes y viernes'),
  }

  /* ---------- Tareas ---------- */
  const task = (id: string, t: Partial<Task> & Pick<Task, 'title'>): Task => ({
    id,
    scope: 'household',
    ownerId: DEMO_UID,
    createdAt: ago(10),
    assignee: null,
    due: null,
    repeat: null,
    rotation: null,
    done: false,
    doneAt: null,
    doneBy: null,
    lastDoneAt: null,
    lastDoneBy: null,
    ...t,
  })
  const tasks = [
    task('t1', { title: 'Sacar la basura', due: today, repeat: { every: 1, unit: 'day' }, rotation: [DEMO_UID, LUCIA, MARCO], assignee: DEMO_UID, lastDoneAt: ago(1), lastDoneBy: MARCO }),
    task('t2', { title: 'Limpiar el baño', due: day(2), repeat: { every: 1, unit: 'week' }, rotation: [LUCIA, MARCO, DEMO_UID], assignee: LUCIA }),
    task('t3', { title: 'Regar las plantas', due: today, repeat: { every: 3, unit: 'day' }, assignee: LUCIA }),
    task('t4', { title: 'Pagar la luz a medias', due: day(-1), assignee: MARCO }),
    task('t5', { title: 'Cambiar la bombilla del pasillo' }),
    task('t6', { title: 'Poner una lavadora de toallas', due: today, done: true, doneAt: ago(0.1), doneBy: MARCO, assignee: MARCO }),
    task('t7', { title: 'Renovar el DNI', scope: 'personal', due: day(5), assignee: DEMO_UID }),
    task('t8', { title: 'Aspirar el salón', due: day(4), repeat: { every: 1, unit: 'week' }, rotation: [MARCO, DEMO_UID, LUCIA], assignee: MARCO }),
  ]

  /* ---------- Calendario ---------- */
  const event = (id: string, e: Partial<CalendarEvent> & Pick<CalendarEvent, 'title' | 'date'>): CalendarEvent => ({
    id,
    scope: 'household',
    ownerId: DEMO_UID,
    createdAt: ago(7),
    start: null,
    end: null,
    who: [],
    repeat: null,
    note: '',
    ...e,
  })
  const events = [
    event('e1', { title: 'Cena con los vecinos', date: today, start: '21:00', end: '23:00', note: 'Llevamos el postre' }),
    event('e2', { title: 'Yoga', date: day(1), start: '19:30', end: '20:30', who: [LUCIA], repeat: 'week', ownerId: LUCIA }),
    event('e3', { title: 'Viene el técnico de la caldera', date: day(2), start: '10:00', end: '12:00', who: [MARCO] }),
    event('e4', { title: 'Cumple de Lucía 🎂', date: day(6), repeat: 'year' }),
    event('e5', { title: 'Partido de pádel', date: day(3), start: '18:00', end: '19:30', who: [DEMO_UID, MARCO] }),
    event('e6', { title: 'Dentista', date: day(8), start: '09:15', scope: 'personal' }),
  ]

  /* ---------- Menú ---------- */
  const meals: Meal[] = []
  const dishes: [string, string[], string | null][] = [
    ['Lentejas con verduras', ['lentejas', 'zanahoria', 'pimiento', 'cebolla'], LUCIA],
    ['Tortilla de patatas', ['huevos', 'patatas', 'cebolla'], DEMO_UID],
    ['Pasta al pesto', ['pasta', 'albahaca', 'parmesano', 'piñones'], MARCO],
    ['Salmón al horno', ['salmón', 'limón', 'patatas'], LUCIA],
    ['Ensalada de garbanzos', ['garbanzos', 'tomate', 'pepino', 'feta'], null],
    ['Crema de calabaza', ['calabaza', 'puerro', 'nata'], DEMO_UID],
    ['Pizza casera', ['masa de pizza', 'mozzarella', 'tomate triturado'], MARCO],
    ['Arroz al curry', ['arroz basmati', 'curry', 'leche de coco', 'pollo'], LUCIA],
    ['Tacos de pollo', ['tortillas', 'pollo', 'aguacate'], null],
    ['Sopa de miso', ['miso', 'tofu', 'algas'], MARCO],
  ]
  weekOf(now).forEach((d, i) => {
    const date = dayKey(d)
    const [lunch, li, lc] = dishes[i % dishes.length]
    const [dinner, di, dc] = dishes[(i + 4) % dishes.length]
    meals.push({ id: mealId(date, 'lunch'), date, slot: 'lunch', dish: lunch, ingredients: li, cook: lc, updatedBy: DEMO_UID })
    if (i % 3 !== 2) meals.push({ id: mealId(date, 'dinner'), date, slot: 'dinner', dish: dinner, ingredients: di, cook: dc, updatedBy: LUCIA })
  })

  /* ---------- Listas ---------- */
  const list = (id: string, name: string, store: string, scope: ShoppingList['scope'] = 'household'): ShoppingList => ({
    id,
    name,
    store,
    scope,
    ownerId: DEMO_UID,
    createdAt: ago(20),
  })
  const lists = [list('l1', 'Compra semanal', 'Mercado'), list('l2', 'Droguería', 'Supermercado'), list('l3', 'Regalo de Lucía', '', 'personal')]
  const item = (id: string, text: string, addedBy: string, checked = false): ListItem => ({
    id,
    text,
    checked,
    addedBy,
    checkedBy: checked ? addedBy : null,
    createdAt: ago(2),
  })
  const items: Record<string, ListItem[]> = {
    l1: [
      item('i1', 'Leche de avena', LUCIA),
      item('i2', 'Pan integral', DEMO_UID),
      item('i3', 'Tomates', MARCO),
      item('i4', 'Huevos (12)', DEMO_UID, true),
      item('i5', 'Aguacates', LUCIA),
      item('i6', 'Café en grano', MARCO, true),
    ],
    l2: [item('i7', 'Detergente', LUCIA), item('i8', 'Papel de cocina', MARCO)],
    l3: [item('i9', 'Libro de cerámica', DEMO_UID), item('i10', 'Maceta grande', DEMO_UID)],
  }

  /* ---------- Notas ---------- */
  const note = (id: string, text: string, color: Note['color'], pinned = false, scope: Note['scope'] = 'household'): Note => ({
    id,
    text,
    color,
    pinned,
    scope,
    ownerId: DEMO_UID,
    createdAt: ago(5),
    updatedAt: ago(1),
  })
  const notes = [
    note('n1', 'Wifi: HomeSync-5G\nContraseña en la nevera 😉', 'sage', true),
    note('n2', 'El casero pasa el sábado a revisar la persiana del salón', 'butter', true),
    note('n3', 'Ideas para el finde: mercadillo, ruta en bici, cine de verano', 'sky'),
    note('n4', 'Teléfono del fontanero: en la carpeta del recibidor', 'sand'),
    note('n5', 'Mirar vuelos para Navidad', 'rose', false, 'personal'),
  ]

  const byId = <T extends { id: string }>(xs: T[]) => Object.fromEntries(xs.map((x) => [x.id, x]))

  return {
    session: null,
    users: { [DEMO_UID]: { householdId: HID } },
    households: { [HID]: { id: HID, name: 'Piso de la calle Luna', createdBy: DEMO_UID, createdAt: ago(40) } },
    members: { [HID]: members },
    invites: {},
    lists: { [HID]: byId(lists) },
    items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k, byId(v)])),
    tasks: { [HID]: byId(tasks) },
    events: { [HID]: byId(events) },
    meals: { [HID]: byId(meals) },
    notes: { [HID]: byId(notes) },
  }
}
