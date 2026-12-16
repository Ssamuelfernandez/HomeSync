import { ChevronLeft, ChevronRight, ShoppingBasket } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CalendarTabs } from '../components/CalendarTabs'
import { IngredientsToList } from '../components/IngredientsToList'
import { MealEditor } from '../components/MealEditor'
import { MealRow } from '../components/MealRow'
import { Card } from '../components/ui'
import type { MealSlot } from '../data/types'
import { addDays, isSameDay, weekOf } from '../logic/dates'
import { collectIngredients, mealId, SLOTS } from '../logic/meals'
import { dayKey } from '../logic/tasks'
import { useActiveHousehold, useBackend } from '../state/app'
import { useLists } from '../state/content'
import { useMenuWindow } from '../state/menu'
import { Screen } from './AppLayout'

const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-ES', opts).format(d).replace(/\./g, '')

/** "14 – 20 dic" o "28 dic – 3 ene" */
function weekRange(days: Date[]): string {
  const [a, b] = [days[0], days[6]]
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${fmt(b, { day: 'numeric', month: 'short' })}`
  return `${fmt(a, { day: 'numeric', month: 'short' })} – ${fmt(b, { day: 'numeric', month: 'short' })}`
}

/** Menú semanal: comida y cena de cada día, y de ahí a la lista de la compra. */
export function MenuScreen() {
  const { me, members, household } = useActiveHousehold()
  const { meals: repo } = useBackend()
  const allLists = useLists()
  const [now] = useState(() => new Date())
  const [anchor, setAnchor] = useState(now)
  const [editing, setEditing] = useState<{ date: string; slot: MealSlot } | null>(null)
  const [toList, setToList] = useState(false)

  const today = dayKey(now)
  const days = weekOf(anchor)
  const from = dayKey(days[0])
  const to = dayKey(days[6])
  const thisWeek = days.some((d) => isSameDay(d, now))
  const { meals, history, byId } = useMenuWindow(from, to)

  // Lo que queda por comer esta semana (desde hoy) o toda la semana si es futura.
  const ingredients = collectIngredients(meals ?? [], from > today ? from : today)
  const planned = (meals ?? []).filter((m) => m.date >= today).length
  // Las listas del hogar primero; también las mías.
  const lists = useMemo(
    () => [...(allLists ?? [])].filter((l) => l.scope === 'household' || l.ownerId === me.uid).sort((a, b) => (a.scope === b.scope ? 0 : a.scope === 'household' ? -1 : 1)),
    [allLists, me.uid],
  )
  const pastWeek = to < today

  return (
    <Screen>
      <header className="pt-4">
        <h1 className="text-[28px] font-semibold tracking-tight">Calendario</h1>
      </header>
      <div className="mt-4 flex justify-center">
        <CalendarTabs />
      </div>

      <div className="mt-5 mb-3 flex items-center justify-between px-1">
        <div>
          <h2 className="text-[15px] font-medium">{thisWeek ? 'Esta semana' : weekRange(days)}</h2>
          {thisWeek && <p className="text-[12.5px] text-muted">{weekRange(days)}</p>}
        </div>
        <div className="flex items-center gap-1">
          {!thisWeek && (
            <button onClick={() => setAnchor(now)} className="mr-1 rounded-full bg-white px-3 py-1 text-[13px] font-medium shadow-soft">
              Esta semana
            </button>
          )}
          <button aria-label="Semana anterior" onClick={() => setAnchor(addDays(anchor, -7))} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Semana siguiente" onClick={() => setAnchor(addDays(anchor, 7))} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {!pastWeek && (
        <button
          onClick={() => setToList(true)}
          disabled={planned === 0}
          className="mb-4 flex w-full items-center gap-3 rounded-card bg-sage px-4 py-3.5 text-left text-white shadow-soft disabled:bg-sage-300"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/20">
            <ShoppingBasket size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">Pasar ingredientes a la compra</span>
            <span className="block text-[12.5px] text-white/80">
              {planned === 0
                ? 'Primero decide algún plato'
                : ingredients.length === 0
                  ? 'Los platos aún no tienen ingredientes'
                  : `${ingredients.length} ingredientes de ${planned} ${planned === 1 ? 'plato' : 'platos'}`}
            </span>
          </span>
        </button>
      )}

      <div className="space-y-3">
        {days.map((d) => {
          const key = dayKey(d)
          const isToday = key === today
          return (
            <Card key={key} className={`p-0 ${key < today ? 'opacity-60' : ''}`}>
              <div className="flex items-baseline gap-2 px-4 pt-3">
                <span className="text-[15px] font-semibold capitalize">{fmt(d, { weekday: 'long' })}</span>
                <span className="text-[13px] text-muted">{d.getDate()}</span>
                {isToday && <span className="ml-auto rounded-full bg-sage-100 px-2 py-0.5 text-[11.5px] font-medium text-sage">Hoy</span>}
              </div>
              <div className="divide-y divide-line px-1 pb-1">
                {SLOTS.map(({ slot }) => (
                  <MealRow key={slot} slot={slot} meal={byId.get(mealId(key, slot))} members={members} onOpen={() => setEditing({ date: key, slot })} />
                ))}
              </div>
            </Card>
          )
        })}
      </div>

      <MealEditor
        target={editing}
        onClose={() => setEditing(null)}
        meal={editing ? byId.get(mealId(editing.date, editing.slot)) : undefined}
        history={history}
        members={members}
        me={me.uid}
        onSave={(input) => void repo.setMeal(household.id, me.uid, input)}
        onDelete={editing ? () => void repo.deleteMeal(household.id, editing.date, editing.slot) : undefined}
      />

      <IngredientsToList open={toList} onClose={() => setToList(false)} ingredients={ingredients} lists={lists} />
    </Screen>
  )
}
