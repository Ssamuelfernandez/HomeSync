import { useToast } from '../components/Toast'
import type { Task, TaskInput } from '../data/types'
import { completeTask, dueLabel, dayKey, reopenTask, stateOf } from '../logic/tasks'
import { useActiveHousehold, useBackend } from './app'

/** Acciones sobre tareas compartidas por las pantallas Hoy y Tareas. */
export function useTaskActions() {
  const { tasks } = useBackend()
  const { household, me, members } = useActiveHousehold()
  const toast = useToast()
  const hid = household.id

  const toggle = (t: Task) => {
    if (t.done) {
      void tasks.updateTask(hid, t.id, reopenTask())
      return
    }
    const before = stateOf(t)
    const after = completeTask(t, me.uid, members.map((m) => m.uid))
    void tasks.updateTask(hid, t.id, after)
    const undo = { label: 'Deshacer', onClick: () => void tasks.updateTask(hid, t.id, before) }
    if (t.repeat && after.due) {
      const who = after.assignee && after.assignee !== t.assignee ? members.find((m) => m.uid === after.assignee) : null
      const next = dueLabel(after.due, dayKey(new Date())).toLowerCase()
      toast(who ? `¡Hecho! Le toca a ${who.uid === me.uid ? 'ti' : who.displayName}, ${next}` : `¡Hecho! Vuelve ${next}`, undo)
    } else {
      toast('¡Hecho!', undo)
    }
  }

  const save = (input: TaskInput, task?: Task | null) => {
    if (task) void tasks.updateTask(hid, task.id, input)
    else void tasks.createTask(hid, me.uid, input)
  }

  const remove = (t: Task) => {
    void tasks.deleteTask(hid, t.id)
    toast('Tarea borrada')
  }

  return { toggle, save, remove }
}
