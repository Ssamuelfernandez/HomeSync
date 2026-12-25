import { CalendarDays, Carrot, ChefHat, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import type { Meal, MealInput, MealSlot, Member } from '../data/types'
import { findDish, parseIngredients, pastDishes, SLOTS, slotLabel, uniqueIngredients } from '../logic/meals'
import { dayKey, dueLabel, fromKey } from '../logic/tasks'
import { Chip } from './Checkbox'
import { PersonPicker } from './PersonPicker'
import { Sheet } from './Sheet'
import { Button, FormLabel, inputClass, titleInputClass } from './ui'

interface Target {
  date: string
  slot: MealSlot
}

interface Props {
  /** Día y comida que se está decidiendo. */
  target: Target
  /** Días entre los que elegir, si se abre desde el "+". Sin ellos, el día viene dado. */
  days?: string[]
  onTarget: (target: Target) => void
  /** Lo que ya hay en ese hueco. */
  meal?: Meal
  /** Comidas de semanas anteriores, para sugerir platos. */
  history: Meal[]
  members: Member[]
  me: string
  onClose: () => void
  onSave: (input: MealInput) => void
  onDelete: () => void
}

/** Hoja para decidir el plato de una comida. Solo el nombre es obligatorio. */
export function MealEditor(props: Props) {
  const { target, days, onClose } = props
  const day = fromKey(target.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })
  return (
    <Sheet open onClose={onClose} title={days ? 'Nuevo plato' : `${slotLabel(target.slot)} del ${day}`}>
      <Body {...props} />
    </Sheet>
  )
}

function Body({ target, days, onTarget, meal: current, history, members, me, onClose, onSave, onDelete }: Props) {
  // Desde el "+" se escribe un plato nuevo; desde el menú se edita el que hay.
  const meal = days ? undefined : current
  const [dish, setDish] = useState(meal?.dish ?? '')
  const [ingredients, setIngredients] = useState<string[]>(meal?.ingredients ?? [])
  const [draft, setDraft] = useState('')
  const [cook, setCook] = useState<string | null>(meal?.cook ?? null)
  const [suggested, setSuggested] = useState<string | null>(null)
  const dishes = pastDishes(history)

  const onDish = (value: string) => {
    setDish(value)
    // Si es un plato ya hecho y aún no hay ingredientes, se rellenan solos.
    const past = findDish(history, value)
    if (past && past.ingredients.length && ingredients.length === 0) {
      setIngredients(past.ingredients)
      setSuggested(past.dish)
    }
  }

  const addDraft = () => {
    const parsed = parseIngredients(draft)
    if (parsed.length) setIngredients((cur) => uniqueIngredients([...cur, ...parsed]))
    setDraft('')
  }

  const save = () => {
    const all = uniqueIngredients([...ingredients, ...parseIngredients(draft)]).slice(0, 40)
    onSave({ date: target.date, slot: target.slot, dish: dish.trim(), ingredients: all, cook })
    onClose()
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (dish.trim()) save()
      }}
    >
      <input
        className={titleInputClass}
        placeholder="Lentejas, pasta, pizza…"
        value={dish}
        maxLength={80}
        onChange={(e) => onDish(e.target.value)}
        autoFocus={!meal}
        list="homesync-dishes"
        aria-label="Plato"
      />
      <datalist id="homesync-dishes">
        {dishes.map((m) => (
          <option key={m.id} value={m.dish} />
        ))}
      </datalist>
      {!meal && dishes.length > 0 && !dish && (
        <div className="no-scrollbar -mx-5 mt-2.5 flex gap-1.5 overflow-x-auto px-5">
          {dishes.slice(0, 8).map((m) => (
            <Chip key={m.id} active={false} onClick={() => onDish(m.dish)}>
              {m.dish}
            </Chip>
          ))}
        </div>
      )}

      {days && (
        <>
          <FormLabel icon={<CalendarDays size={18} />}>Cuándo</FormLabel>
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5">
            {days.map((date) => (
              <Chip key={date} active={date === target.date} onClick={() => onTarget({ ...target, date })}>
                {dueLabel(date, dayKey(new Date()))}
              </Chip>
            ))}
          </div>
          <div className="mt-1.5 flex gap-1.5">
            {SLOTS.map(({ slot, label }) => (
              <Chip key={slot} active={slot === target.slot} onClick={() => onTarget({ ...target, slot })}>
                {label}
              </Chip>
            ))}
          </div>
          {current && <p className="mt-2 px-1 text-[14px] text-danger">Ya hay {current.dish}. Si guardas, lo cambias por este plato.</p>}
        </>
      )}

      {members.length > 1 && (
        <>
          <FormLabel icon={<ChefHat size={18} />}>Quién cocina</FormLabel>
          <PersonPicker members={members} me={me} selected={cook ? [cook] : []} onPick={setCook} none="Quien sea" onNone={() => setCook(null)} />
        </>
      )}

      <FormLabel icon={<Carrot size={18} />}>Ingredientes</FormLabel>
      {ingredients.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {ingredients.map((i) => (
            <span key={i} className="inline-flex h-11 items-center rounded-full bg-white pl-4 text-[15px] font-medium">
              {i}
              <button type="button" aria-label={`Quitar ${i}`} onClick={() => setIngredients((cur) => cur.filter((x) => x !== i))} className="grid size-11 place-items-center rounded-full text-muted">
                <X size={16} />
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        className={inputClass}
        placeholder="Huevos, patatas, cebolla…"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && draft.trim()) {
            e.preventDefault()
            addDraft()
          }
        }}
        onBlur={addDraft}
        aria-label="Añadir ingredientes (opcional)"
      />
      <p className="mt-1.5 px-1 text-[13px] leading-snug text-muted">
        {suggested ? `Los de la última vez que hicisteis ${suggested}.` : 'Opcional. Sepáralos con comas; luego los pasas a la compra con un toque.'}
      </p>

      <Button type="submit" className="mt-6 w-full" disabled={!dish.trim()}>
        Guardar plato
      </Button>
      {meal && (
        <Button
          type="button"
          variant="ghost"
          className="mt-1 w-full text-danger"
          onClick={() => {
            onDelete()
            onClose()
          }}
        >
          <Trash2 size={18} />
          Quitar del menú
        </Button>
      )}
    </form>
  )
}
