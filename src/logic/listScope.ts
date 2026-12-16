import type { Scope, ShoppingList } from '../data/types'

/** Listas según el selector Hogar · Mío. Si vives solo, todas. */
export function listsInScope(lists: ShoppingList[], scope: Scope, me: string, showToggle: boolean): ShoppingList[] {
  if (!showToggle) return lists.filter((l) => l.scope === 'household' || l.ownerId === me)
  if (scope === 'household') return lists.filter((l) => l.scope === 'household')
  return lists.filter((l) => l.scope === 'personal' && l.ownerId === me)
}
