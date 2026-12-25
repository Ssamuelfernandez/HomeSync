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

/** "falta 1 cosa", "faltan 4 cosas" o "todo comprado". */
export function missingLabel(pending: number, total: number): string {
  if (total === 0) return 'lista vacía'
  if (pending === 0) return 'todo comprado'
  return pending === 1 ? 'falta 1 cosa' : `faltan ${pending} cosas`
}

/** Une la tienda y el estado en una frase: "Mercado, faltan 4 cosas". */
export function listDetail(store: string, pending: number, total: number): string {
  const text = [store, missingLabel(pending, total)].filter(Boolean).join(', ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export { listsInScope } from './listScope'
