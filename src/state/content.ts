/** Hooks para leer tareas y listas en tiempo real. */
import { useEffect, useState } from 'react'
import type { CalendarEvent, ListItem, Meal, Note, ShoppingList, Task } from '../data/types'
import { useActiveHousehold, useBackend } from './app'

/** Guarda a qué clave pertenecen los datos, para no mostrar los de otra lista u hogar mientras carga. */
function useWatched<T>(key: string | null, subscribe: (set: (v: T) => void) => (() => void) | undefined) {
  const [state, setState] = useState<{ key: string; value: T }>()
  useEffect(() => {
    if (!key) return
    return subscribe((value) => setState({ key, value }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return key && state?.key === key ? state.value : undefined
}

/** Tareas del hogar y mis personales. undefined mientras carga. */
export function useTasks(): Task[] | undefined {
  const { tasks } = useBackend()
  const { household, me } = useActiveHousehold()
  return useWatched(`${household.id}/${me.uid}`, (set) => tasks.watchTasks(household.id, me.uid, set))
}

/** Listas del hogar y mis personales. undefined mientras carga. */
export function useLists(): ShoppingList[] | undefined {
  const { lists } = useBackend()
  const { household, me } = useActiveHousehold()
  return useWatched(`${household.id}/${me.uid}`, (set) => lists.watchLists(household.id, me.uid, set))
}

export function useListItems(listId: string | null): ListItem[] | undefined {
  const { lists } = useBackend()
  const { household } = useActiveHousehold()
  return useWatched(listId ? `${household.id}/${listId}` : null, (set) => lists.watchItems(household.id, listId!, set))
}

/** Eventos del hogar y mis personales. undefined mientras carga. */
export function useEvents(): CalendarEvent[] | undefined {
  const { events } = useBackend()
  const { household, me } = useActiveHousehold()
  return useWatched(`${household.id}/${me.uid}`, (set) => events.watchEvents(household.id, me.uid, set))
}

/** Comidas del menú entre dos días `yyyy-mm-dd`. undefined mientras carga. */
export function useMeals(from: string, to: string): Meal[] | undefined {
  const { meals } = useBackend()
  const { household } = useActiveHousehold()
  return useWatched(`${household.id}/${from}/${to}`, (set) => meals.watchMeals(household.id, from, to, set))
}

/** Notas del hogar y mis personales. undefined mientras carga. */
export function useNotes(): Note[] | undefined {
  const { notes } = useBackend()
  const { household, me } = useActiveHousehold()
  return useWatched(`${household.id}/${me.uid}`, (set) => notes.watchNotes(household.id, me.uid, set))
}
