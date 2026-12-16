import { Plus } from 'lucide-react'
import type { Meal, MealSlot, Member } from '../data/types'
import { slotLabel } from '../logic/meals'
import { Avatar } from './Avatar'

/** Una comida del menú: momento, plato (o hueco para decidir) y quién cocina. */
export function MealRow({ slot, meal, members, onOpen }: { slot: MealSlot; meal?: Meal; members: Member[]; onOpen: () => void }) {
  const cook = members.find((m) => m.uid === meal?.cook)
  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 px-3 py-2.5 text-left">
      <span className="w-14 shrink-0 text-[12.5px] font-medium text-muted">{slotLabel(slot)}</span>
      {meal ? (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium">{meal.dish}</span>
          {meal.ingredients.length > 0 && <span className="block truncate text-[12.5px] text-muted">{meal.ingredients.join(', ')}</span>}
        </span>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[14px] text-muted/80">
          <Plus size={15} />
          Sin decidir
        </span>
      )}
      {cook && <Avatar member={cook} size={26} />}
    </button>
  )
}
