import { ChevronDown, ChevronRight, Plus, ShoppingBasket } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { StepButton } from '../components/CalendarCard'
import { AgendaTabs, PageHeader } from '../components/Headers'
import { IngredientsToList } from '../components/IngredientsToList'
import type { Meal, MealSlot, Member } from '../data/types'
import { addDays, isSameDay, weekdayShort, weekOf } from '../logic/dates'
import { collectIngredients, mealId, SLOTS } from '../logic/meals'
import { dayKey } from '../logic/tasks'
import { useActiveHousehold } from '../state/app'
import { useLists } from '../state/content'
import { useAddDay, useEditors } from '../state/editors'
import { useMenuWindow } from '../state/menu'
import { Screen } from './AppLayout'

const monthName = (d: Date) => new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(d)

/** "Del 14 al 20 de diciembre" o "Del 28 de diciembre al 3 de enero". */
function weekRange(days: Date[]): string {
  const [a, b] = [days[0], days[6]]
  const start = a.getMonth() === b.getMonth() ? `${a.getDate()}` : `${a.getDate()} de ${monthName(a)}`
  return `Del ${start} al ${b.getDate()} de ${monthName(b)}`
}

/** "Esta semana", "La semana que viene", "Hace 3 semanas"… */
function weekName(days: Date[], now: Date): string {
  const n = Math.round((days[0].getTime() - weekOf(now)[0].getTime()) / (7 * 864e5))
  if (n === 0) return 'Esta semana'
  if (n === 1) return 'La semana que viene'
  if (n === -1) return 'La semana pasada'
  return n > 0 ? `Dentro de ${n} semanas` : `Hace ${-n} semanas`
}

/** Menú semanal: comida y cena de cada día, y de ahí a la lista de la compra. */
export function MenuScreen() {
  const { me, members } = useActiveHousehold()
  const { open } = useEditors()
  const allLists = useLists()
  const [now] = useState(() => new Date())
  const [anchor, setAnchor] = useState(now)
  const [showPast, setShowPast] = useState(false)
  const [toList, setToList] = useState(false)

  const today = dayKey(now)
  const days = weekOf(anchor)
  const from = dayKey(days[0])
  const to = dayKey(days[6])
  const thisWeek = days.some((d) => isSameDay(d, now))
  const { meals, byId } = useMenuWindow(from, to)
  useAddDay(from)

  // En la semana actual, los días que ya pasaron se guardan aparte.
  const past = thisWeek ? days.filter((d) => dayKey(d) < today) : []
  const visible = showPast ? days : days.filter((d) => !past.includes(d))

  // Lo que queda por comer esta semana (desde hoy) o toda la semana si es futura.
  const upcoming = (meals ?? []).filter((m) => m.date >= today)
  const ingredients = collectIngredients(upcoming, from)
  // Las listas del hogar primero; también las mías.
  const lists = useMemo(
    () => (allLists ?? []).filter((l) => l.scope === 'household' || l.ownerId === me.uid).sort((a, b) => Number(a.scope === 'personal') - Number(b.scope === 'personal')),
    [allLists, me.uid],
  )

  return (
    <Screen>
      <PageHeader scope={false}>
        <AgendaTabs />
      </PageHeader>

      <div className="mt-1 flex min-h-12 items-center justify-between gap-2 pl-1">
        <div className="min-w-0">
          <h2 className="text-[17px] leading-[22px] font-semibold tracking-tight">{weekName(days, now)}</h2>
          <p className="truncate text-[13px] leading-[18px] text-muted">{weekRange(days)}</p>
        </div>
        <div className="flex shrink-0 items-center">
          {!thisWeek && (
            <button onClick={() => setAnchor(now)} className="h-9 rounded-full bg-sage-100 px-3.5 text-[14px] font-semibold text-sage">
              Hoy
            </button>
          )}
          <StepButton dir={-1} label="Semana anterior" onClick={() => setAnchor(addDays(anchor, -7))} />
          <StepButton dir={1} label="Semana siguiente" onClick={() => setAnchor(addDays(anchor, 7))} />
        </div>
      </div>

      {upcoming.length > 0 && (
        <button onClick={() => setToList(true)} className="mt-2.5 flex min-h-15 w-full items-center gap-3 rounded-[1.25rem] bg-shop-100 px-4 py-2.5 text-left text-shop active:brightness-95">
          <ShoppingBasket size={24} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-5 font-semibold text-ink">Pasar a la compra</span>
            <span className="block text-[13px] leading-[18px] text-soft">
              {ingredients.length === 0
                ? 'Los platos aún no tienen ingredientes'
                : `${ingredients.length === 1 ? '1 ingrediente' : `${ingredients.length} ingredientes`} de ${upcoming.length === 1 ? '1 plato' : `${upcoming.length} platos`}`}
            </span>
          </span>
          <ChevronRight size={20} strokeWidth={2.2} />
        </button>
      )}

      <div className="mt-3.5 space-y-2">
        {visible.map((d) => {
          const key = dayKey(d)
          return (
            <DayMeals
              key={key}
              day={d}
              today={key === today}
              past={key < today}
              members={members}
              mealAt={(slot) => byId.get(mealId(key, slot))}
              onOpen={(slot) => open({ kind: 'meal', target: { date: key, slot } })}
            />
          )
        })}
      </div>
      {past.length > 0 && (
        <button onClick={() => setShowPast(!showPast)} aria-expanded={showPast} className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 px-3 text-[14px] font-semibold text-muted">
          {showPast ? 'Ocultar los días anteriores' : 'Ver los días anteriores'}
          <ChevronDown size={17} strokeWidth={2.2} className={showPast ? 'rotate-180' : ''} />
        </button>
      )}

      <IngredientsToList open={toList} onClose={() => setToList(false)} ingredients={ingredients} lists={lists} />
    </Screen>
  )
}

/** Un día del menú en una sola tarjeta: la fecha a la izquierda, comida y cena a la derecha. */
function DayMeals({
  day,
  today,
  past,
  members,
  mealAt,
  onOpen,
}: {
  day: Date
  today: boolean
  past: boolean
  members: Member[]
  mealAt: (slot: MealSlot) => Meal | undefined
  onOpen: (slot: MealSlot) => void
}) {
  return (
    <section
      aria-label={day.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
      className={`flex items-stretch gap-3 rounded-[1.25rem] bg-white py-2 pr-3.5 pl-2 shadow-soft ${past ? 'opacity-65' : ''}`}
    >
      <div className={`flex w-13 shrink-0 flex-col items-center justify-center rounded-[0.875rem] ${today ? 'bg-sage text-white' : 'bg-ivory'}`}>
        <span className={`text-[12px] leading-[15px] ${today ? 'text-white/85' : 'text-muted'}`}>{weekdayShort(day)}</span>
        <span className="text-[19px] leading-[23px] font-semibold">{day.getDate()}</span>
      </div>
      <div className="min-w-0 flex-1">
        {SLOTS.map(({ slot, label }) => {
          const meal = mealAt(slot)
          const cook = members.find((m) => m.uid === meal?.cook)
          return (
            <button key={slot} onClick={() => onOpen(slot)} className="flex min-h-9 w-full items-center gap-2 text-left">
              <span className="w-12 shrink-0 text-[13px] text-muted">{label}</span>
              {meal ? (
                <span className="line-clamp-2 min-w-0 flex-1 text-[15px] leading-5 font-medium">{meal.dish}</span>
              ) : (
                <span className="flex flex-1 items-center gap-1.5 text-[15px] font-semibold text-sage">
                  <Plus size={16} strokeWidth={2.4} />
                  Elegir
                </span>
              )}
              {cook && <Avatar member={cook} size={24} />}
            </button>
          )
        })}
      </div>
    </section>
  )
}
