import { describe, expect, it } from 'vitest'
import type { ListItem, Task } from '../data/types'
import { decideAdd, normalizeItem, splitItems } from './lists'
import {
  addInterval,
  completeTask,
  dayKey,
  dueLabel,
  groupTasks,
  nextAssignee,
  nextDue,
  pendingCountByDay,
  repeatLabel,
  repeatsOn,
  tasksForDay,
  tasksInScope,
} from './tasks'

const task = (p: Partial<Task> = {}): Task => ({
  id: Math.random().toString(36).slice(2),
  title: 'Tarea',
  scope: 'household',
  ownerId: 'ana',
  createdAt: new Date(2026, 11, 1),
  assignee: null,
  due: null,
  repeat: null,
  rotation: null,
  done: false,
  doneAt: null,
  doneBy: null,
  lastDoneAt: null,
  lastDoneBy: null,
  ...p,
})

describe('fechas de tareas', () => {
  it('claves de día con ceros', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('suma días, semanas y meses', () => {
    expect(addInterval('2026-12-30', { every: 3, unit: 'day' })).toBe('2027-01-02')
    expect(addInterval('2026-12-16', { every: 2, unit: 'week' })).toBe('2026-12-30')
    expect(addInterval('2026-01-31', { every: 1, unit: 'month' })).toBe('2026-02-28')
    expect(addInterval('2026-11-15', { every: 3, unit: 'month' })).toBe('2027-02-15')
  })

  it('la siguiente fecha mantiene el ritmo y nunca cae en el pasado', () => {
    const weekly = { every: 1, unit: 'week' as const }
    // Lunes 14 hecha el miércoles 16: la siguiente es el lunes 21.
    expect(nextDue({ due: '2026-12-14', repeat: weekly }, '2026-12-16')).toBe('2026-12-21')
    // Muy atrasada: salta a la próxima futura.
    expect(nextDue({ due: '2026-11-02', repeat: weekly }, '2026-12-16')).toBe('2026-12-21')
    // Hecha el mismo día.
    expect(nextDue({ due: '2026-12-16', repeat: weekly }, '2026-12-16')).toBe('2026-12-23')
    // Sin fecha: desde hoy.
    expect(nextDue({ due: null, repeat: { every: 1, unit: 'day' } }, '2026-12-16')).toBe('2026-12-17')
  })

  it('proyecta repeticiones futuras', () => {
    const t = { due: '2026-12-16', repeat: { every: 2, unit: 'day' as const } }
    expect(repeatsOn(t, '2026-12-18')).toBe(true)
    expect(repeatsOn(t, '2026-12-19')).toBe(false)
    expect(repeatsOn(t, '2026-12-14')).toBe(false)
  })

  it('textos', () => {
    expect(repeatLabel({ every: 1, unit: 'week' })).toBe('Cada semana')
    expect(repeatLabel({ every: 3, unit: 'month' })).toBe('Cada 3 meses')
    expect(dueLabel('2026-12-16', '2026-12-16')).toBe('Hoy')
    expect(dueLabel('2026-12-17', '2026-12-16')).toBe('Mañana')
    expect(dueLabel('2026-12-15', '2026-12-16')).toBe('Ayer')
  })
})

describe('turnos', () => {
  it('pasa al siguiente y vuelve al principio', () => {
    expect(nextAssignee(['ana', 'bea', 'carla'], 'bea', ['ana', 'bea', 'carla'])).toBe('carla')
    expect(nextAssignee(['ana', 'bea', 'carla'], 'carla', ['ana', 'bea', 'carla'])).toBe('ana')
  })

  it('salta a quien ya no está', () => {
    expect(nextAssignee(['ana', 'bea', 'carla'], 'ana', ['ana', 'carla'])).toBe('carla')
    expect(nextAssignee(['ana', 'bea'], null, ['bea'])).toBe('bea')
  })
})

describe('completar', () => {
  const now = new Date(2026, 11, 16, 10)

  it('una tarea simple se cierra', () => {
    const s = completeTask(task({ due: '2026-12-16' }), 'bea', ['ana', 'bea'], now)
    expect(s).toMatchObject({ done: true, doneBy: 'bea', lastDoneBy: 'bea', due: '2026-12-16' })
  })

  it('una repetida con turnos avanza fecha y responsable', () => {
    const t = task({ due: '2026-12-16', repeat: { every: 1, unit: 'week' }, rotation: ['ana', 'bea'], assignee: 'ana' })
    const s = completeTask(t, 'ana', ['ana', 'bea'], now)
    expect(s).toMatchObject({ done: false, due: '2026-12-23', assignee: 'bea', lastDoneBy: 'ana' })
  })
})

describe('qué se ve', () => {
  const tasks = [
    task({ id: 'h', scope: 'household' }),
    task({ id: 'hm', scope: 'household', assignee: 'bea' }),
    task({ id: 'pa', scope: 'personal', ownerId: 'ana' }),
    task({ id: 'pb', scope: 'personal', ownerId: 'bea' }),
  ]
  const ids = (t: Task[]) => t.map((x) => x.id).sort()

  it('Hogar: solo lo del hogar', () => {
    expect(ids(tasksInScope(tasks, 'household', 'bea', true))).toEqual(['h', 'hm'])
  })
  it('Mío: lo personal mío y lo del hogar que me toca', () => {
    expect(ids(tasksInScope(tasks, 'personal', 'bea', true))).toEqual(['hm', 'pb'])
  })
  it('Viviendo solo se ve todo lo mío', () => {
    expect(ids(tasksInScope(tasks, 'household', 'ana', false))).toEqual(['h', 'hm', 'pa'])
  })

  it('agrupa por fecha', () => {
    const g = groupTasks(
      [task({ due: '2026-12-10' }), task({ due: '2026-12-16' }), task({ due: '2026-12-20' }), task(), task({ done: true })],
      '2026-12-16',
    )
    expect([g.overdue.length, g.today.length, g.upcoming.length, g.someday.length, g.done.length]).toEqual([1, 1, 1, 1, 1])
  })

  it('lo hecho hoy se queda en Hoy, al final; lo de otros días pasa a Hechas', () => {
    const g = groupTasks(
      [
        task({ id: 'hoy', done: true, doneAt: new Date(2026, 11, 16, 9), due: '2026-12-14' }),
        task({ id: 'ayer', done: true, doneAt: new Date(2026, 11, 15, 9), due: '2026-12-15' }),
        task({ id: 'pendiente', due: '2026-12-16' }),
      ],
      '2026-12-16',
    )
    expect(g.today.map((t) => t.id)).toEqual(['pendiente', 'hoy'])
    expect(ids(g.done)).toEqual(['ayer'])
  })

  it('el día de hoy incluye atrasadas y lo hecho hoy; los futuros, las repeticiones', () => {
    const today = '2026-12-16'
    const list = [
      task({ id: 'late', due: '2026-12-10' }),
      task({ id: 'today', due: today }),
      task({ id: 'done', done: true, doneAt: new Date(2026, 11, 16, 9), due: today }),
      task({ id: 'rep', due: '2026-12-17', repeat: { every: 1, unit: 'day' }, lastDoneAt: new Date(2026, 11, 16, 8) }),
      task({ id: 'someday' }),
    ]
    expect(tasksForDay(list, today, today).map((r) => `${r.task.id}:${r.kind}`)).toEqual([
      'late:overdue',
      'today:due',
      'done:done',
      'rep:done',
    ])
    expect(tasksForDay(list, '2026-12-18', today).map((r) => `${r.task.id}:${r.kind}`)).toEqual(['rep:projected'])
    const week = [0, 1, 2].map((i) => new Date(2026, 11, 16 + i))
    expect(pendingCountByDay(list, week, today)).toEqual({ '2026-12-16': 2, '2026-12-17': 1, '2026-12-18': 1 })
  })
})

describe('listas', () => {
  const item = (id: string, text: string, checked = false, t = 0): ListItem => ({
    id,
    text,
    checked,
    addedBy: 'ana',
    checkedBy: null,
    createdAt: new Date(t),
  })

  it('compara sin tildes ni mayúsculas', () => {
    expect(normalizeItem('  Plátanos  MADUROS ')).toBe('platanos maduros')
  })

  it('no duplica lo pendiente y recupera lo tachado', () => {
    const items = [item('1', 'Leche'), item('2', 'Pan', true)]
    expect(decideAdd(items, 'leche')).toEqual({ kind: 'duplicate' })
    expect(decideAdd(items, 'PAN')).toEqual({ kind: 'recheck', id: '2' })
    expect(decideAdd(items, 'Huevos')).toEqual({ kind: 'new' })
  })

  it('lo último apuntado arriba y lo tachado aparte', () => {
    const { pending, checked } = splitItems([item('a', 'A', false, 1), item('b', 'B', false, 2), item('c', 'C', true)])
    expect(pending.map((i) => i.id)).toEqual(['b', 'a'])
    expect(checked.map((i) => i.id)).toEqual(['c'])
  })
})
