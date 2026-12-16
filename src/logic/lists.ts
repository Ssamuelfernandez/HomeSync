/** Lógica pura de las listas de la compra. */
import type { ListItem } from '../data/types'

/** Para comparar artículos: sin mayúsculas, tildes ni espacios de más. */
export function normalizeItem(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export type AddDecision = { kind: 'new' } | { kind: 'duplicate' } | { kind: 'recheck'; id: string }

/** Al apuntar algo: no se duplica lo pendiente, y lo ya tachado vuelve a pendiente. */
export function decideAdd(items: ListItem[], text: string): AddDecision {
  const n = normalizeItem(text)
  const same = items.filter((i) => normalizeItem(i.text) === n)
  if (same.some((i) => !i.checked)) return { kind: 'duplicate' }
  if (same.length) return { kind: 'recheck', id: same[0].id }
  return { kind: 'new' }
}

/** Pendientes primero (lo último apuntado arriba), luego lo tachado. */
export function splitItems(items: ListItem[]): { pending: ListItem[]; checked: ListItem[] } {
  const newest = (a: ListItem, b: ListItem) => b.createdAt.getTime() - a.createdAt.getTime()
  return {
    pending: items.filter((i) => !i.checked).sort(newest),
    checked: items.filter((i) => i.checked).sort((a, b) => a.text.localeCompare(b.text, 'es')),
  }
}

export function pendingLabel(n: number): string {
  if (n === 0) return 'Todo comprado'
  return n === 1 ? '1 pendiente' : `${n} pendientes`
}

export { listsInScope } from './listScope'
