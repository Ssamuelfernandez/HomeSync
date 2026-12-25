/**
 * Un solo sitio para crear y editar: tareas, planes, platos, notas y compra.
 * El botón "+" y las pantallas solo dicen qué abrir; aquí se montan las hojas y se guarda.
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AddMenu } from '../components/AddMenu'
import { EventEditor } from '../components/EventEditor'
import { ListEditor } from '../components/ListEditor'
import { MealEditor } from '../components/MealEditor'
import { NoteEditor } from '../components/NoteEditor'
import { QuickAddItem } from '../components/QuickAddItem'
import { TaskEditor } from '../components/TaskEditor'
import { useToast } from '../components/Toast'
import type { CalendarEvent, MealSlot, Note, Task } from '../data/types'
import { addDays } from '../logic/dates'
import { firstFreeMeal, mealId } from '../logic/meals'
import { dayKey, fromKey } from '../logic/tasks'
import { useActiveHousehold, useBackend, useScope } from './app'
import { useEventActions } from './eventActions'
import { useMenuWindow } from './menu'
import { useNoteActions } from './noteActions'
import { useTaskActions } from './taskActions'

/** Qué hoja está abierta. Sin elemento (`task`, `event`…) se crea uno nuevo. */
export type Editor =
  | { kind: 'menu' }
  | { kind: 'task'; task?: Task }
  | { kind: 'event'; event?: CalendarEvent }
  | { kind: 'meal'; target?: { date: string; slot: MealSlot } }
  | { kind: 'note'; note?: Note }
  | { kind: 'item' }
  | { kind: 'list' }

interface EditorsState {
  open: (editor: Editor) => void
  /** Día para lo nuevo, si la pantalla tiene uno elegido. null = hoy. */
  setDay: (key: string | null) => void
}

const EditorsContext = createContext<EditorsState | null>(null)

export function useEditors() {
  const value = useContext(EditorsContext)
  if (!value) throw new Error('useEditors fuera de EditorsProvider')
  return value
}

/** Lo que se añada mientras esta pantalla esté abierta cae en el día `key`. */
export function useAddDay(key: string) {
  const { setDay } = useEditors()
  useEffect(() => {
    setDay(key)
    return () => setDay(null)
  }, [key, setDay])
}

export function EditorsProvider({ children }: { children: ReactNode }) {
  const [editor, setEditor] = useState<Editor | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const value = useMemo(() => ({ open: setEditor, setDay }), [])
  return (
    <EditorsContext.Provider value={value}>
      {children}
      {editor && <EditorHost editor={editor} day={day} open={setEditor} onClose={() => setEditor(null)} />}
    </EditorsContext.Provider>
  )
}

function EditorHost({ editor, day, open, onClose }: { editor: Editor; day: string | null; open: (e: Editor) => void; onClose: () => void }) {
  const { lists } = useBackend()
  const { household, me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const tasks = useTaskActions()
  const events = useEventActions()
  const notes = useNoteActions()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // En un día ya pasado no se apunta nada nuevo: cae en hoy.
  const [today] = useState(() => dayKey(new Date()))
  const date = day && day > today ? day : today
  const common = { onClose, members, me: me.uid, showScope: showToggle }

  /** Avisa de lo que se acaba de crear y, si no está a la vista, ofrece ir a verlo. */
  const added = (message: string, to: string) => toast(message, pathname === to ? undefined : { label: 'Ver', onClick: () => navigate(to) })

  switch (editor.kind) {
    case 'menu':
      return <AddMenu onClose={onClose} onPick={(kind) => open({ kind })} />
    case 'task': {
      const { task } = editor
      return (
        <TaskEditor
          {...common}
          task={task}
          defaults={{ due: date, scope }}
          onSave={(input) => {
            tasks.save(input, task)
            if (!task) added('Tarea añadida', '/tareas')
          }}
          onDelete={task && (() => tasks.remove(task))}
        />
      )
    }
    case 'event': {
      const { event } = editor
      return (
        <EventEditor
          {...common}
          event={event}
          defaults={{ date, scope }}
          onSave={(input) => {
            events.save(input, event)
            if (!event) added('Plan añadido', '/calendario')
          }}
          onDelete={event && (() => events.remove(event))}
        />
      )
    }
    case 'meal':
      return <MealHost target={editor.target} from={date} onClose={onClose} onAdded={() => added('Plato añadido al menú', '/calendario/menu')} />
    case 'note': {
      const { note } = editor
      return (
        <NoteEditor
          {...common}
          note={note}
          // Desde Hoy, fijada: es la única forma de que se vea ahí.
          defaults={{ scope, pinned: pathname === '/' }}
          onSave={(input) => {
            notes.save(input, note)
            if (!note) added('Nota guardada', '/listas/notas')
          }}
          onDelete={note && (() => notes.remove(note))}
        />
      )
    }
    case 'item':
      return <QuickAddItem onClose={onClose} onNewList={() => open({ kind: 'list' })} />
    case 'list':
      return (
        <ListEditor
          onClose={onClose}
          defaultScope={scope}
          showScope={showToggle}
          onSave={async (input) => navigate(`/listas/${await lists.createList(household.id, me.uid, input)}`)}
        />
      )
  }
}

/** Plato del menú. Desde el "+" se elige también el día; desde un hueco del menú, ya viene dado. */
function MealHost({
  target,
  from,
  onClose,
  onAdded,
}: {
  target?: { date: string; slot: MealSlot }
  from: string
  onClose: () => void
  onAdded: () => void
}) {
  const { meals: repo } = useBackend()
  const { household, me, members } = useActiveHousehold()
  const first = target?.date ?? from
  const days = Array.from({ length: 7 }, (_, i) => dayKey(addDays(fromKey(first), i)))
  const { meals, history, byId } = useMenuWindow(first, target ? first : days[6])
  const [picked, setPicked] = useState<{ date: string; slot: MealSlot } | null>(null)

  if (!meals) return null
  const current = target ?? picked ?? firstFreeMeal(days, (id) => byId.has(id))
  const meal = byId.get(mealId(current.date, current.slot))
  return (
    <MealEditor
      target={current}
      days={target ? undefined : days}
      onTarget={setPicked}
      meal={meal}
      history={history}
      members={members}
      me={me.uid}
      onClose={onClose}
      onSave={(input) => {
        void repo.setMeal(household.id, me.uid, input)
        if (!target) onAdded()
      }}
      onDelete={() => void repo.deleteMeal(household.id, current.date, current.slot)}
    />
  )
}
