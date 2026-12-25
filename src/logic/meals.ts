/** Lógica pura del menú semanal. */
import type { Meal, MealSlot } from '../data/types'
import { normalizeItem } from './lists'

export const SLOTS: { slot: MealSlot; label: string }[] = [
  { slot: 'lunch', label: 'Comida' },
  { slot: 'dinner', label: 'Cena' },
]

export const slotLabel = (slot: MealSlot) => SLOTS.find((s) => s.slot === slot)!.label

export const mealId = (date: string, slot: MealSlot) => `${date}_${slot}`

/**
 * Comida y cena de un día. Con `cook`, solo las que cocina esa persona (vista Mío);
 * con `gaps`, también los huecos por decidir.
 */
export function mealsOfDay(meals: Meal[], date: string, { cook, gaps }: { cook: string | null; gaps: boolean }): { slot: MealSlot; meal: Meal | null }[] {
  return SLOTS.map(({ slot }) => ({ slot, meal: meals.find((m) => m.id === mealId(date, slot)) ?? null })).filter(
    ({ meal }) => (meal ? !cook || meal.cook === cook : gaps),
  )
}

/** El primer hueco del menú entre `days`; si está todo decidido, la primera comida. */
export function firstFreeMeal(days: string[], taken: (id: string) => boolean): { date: string; slot: MealSlot } {
  for (const date of days) for (const { slot } of SLOTS) if (!taken(mealId(date, slot))) return { date, slot }
  return { date: days[0], slot: SLOTS[0].slot }
}

/** "tomate, cebolla\najo" → ["tomate", "cebolla", "ajo"], sin vacíos ni repetidos. */
export function parseIngredients(text: string): string[] {
  return uniqueIngredients(text.split(/[,\n;]/))
}

export function uniqueIngredients(list: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of list) {
    const t = raw.replace(/\s+/g, ' ').trim()
    const n = normalizeItem(t)
    if (!n || seen.has(n)) continue
    seen.add(n)
    out.push(t)
  }
  return out
}

export interface Ingredient {
  text: string
  /** Platos que lo usan. */
  dishes: string[]
}

/** Ingredientes de las comidas desde `from` (incluido), sin repetir. */
export function collectIngredients(meals: Meal[], from: string): Ingredient[] {
  const byKey = new Map<string, Ingredient>()
  const order = (m: Meal) => SLOTS.findIndex((s) => s.slot === m.slot)
  const sorted = [...meals].filter((m) => m.date >= from).sort((a, b) => a.date.localeCompare(b.date) || order(a) - order(b))
  for (const m of sorted) {
    for (const raw of m.ingredients) {
      const n = normalizeItem(raw)
      if (!n) continue
      const cur = byKey.get(n)
      if (cur) {
        if (!cur.dishes.includes(m.dish)) cur.dishes.push(m.dish)
      } else byKey.set(n, { text: raw.trim(), dishes: [m.dish] })
    }
  }
  return [...byKey.values()]
}

/** Platos ya hechos, el más reciente primero, para sugerir nombre e ingredientes. */
export function pastDishes(meals: Meal[]): Meal[] {
  const seen = new Set<string>()
  const out: Meal[] = []
  for (const m of [...meals].sort((a, b) => b.date.localeCompare(a.date))) {
    const n = normalizeItem(m.dish)
    if (seen.has(n)) continue
    seen.add(n)
    out.push(m)
  }
  return out
}

export function findDish(meals: Meal[], dish: string): Meal | undefined {
  const n = normalizeItem(dish)
  return n ? pastDishes(meals).find((m) => normalizeItem(m.dish) === n) : undefined
}
