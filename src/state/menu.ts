import { useMemo } from 'react'
import type { Meal } from '../data/types'
import { addDays } from '../logic/dates'
import { dayKey, fromKey } from '../logic/tasks'
import { useMeals } from './content'

/** Semanas hacia atrás que se miran para sugerir platos ya hechos. */
const HISTORY_WEEKS = 6

/**
 * Comidas de una ventana de días y de las semanas anteriores (para sugerencias).
 * `from` y `to` son claves `yyyy-mm-dd`.
 */
export function useMenuWindow(from: string, to: string): { meals: Meal[] | undefined; history: Meal[]; byId: Map<string, Meal> } {
  const historyFrom = dayKey(addDays(fromKey(from), -7 * HISTORY_WEEKS))
  const all = useMeals(historyFrom, to)
  return useMemo(() => {
    const meals = all?.filter((m) => m.date >= from)
    return {
      meals,
      history: all ?? [],
      byId: new Map((meals ?? []).map((m) => [m.id, m])),
    }
  }, [all, from])
}
