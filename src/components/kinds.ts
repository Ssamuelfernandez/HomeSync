import { CalendarDays, type LucideIcon, ShoppingBasket, SquareCheck, StickyNote, Utensils } from 'lucide-react'

export type Kind = 'task' | 'plan' | 'meal' | 'shop' | 'note'

/** Cada clase de cosa tiene siempre el mismo icono y el mismo color en toda la app. */
export const KINDS: Record<Kind, { Icon: LucideIcon; tone: string }> = {
  task: { Icon: SquareCheck, tone: 'bg-sage-100 text-sage' },
  plan: { Icon: CalendarDays, tone: 'bg-plan-100 text-plan' },
  meal: { Icon: Utensils, tone: 'bg-meal-100 text-meal' },
  shop: { Icon: ShoppingBasket, tone: 'bg-shop-100 text-shop' },
  note: { Icon: StickyNote, tone: 'bg-note-100 text-note' },
}
