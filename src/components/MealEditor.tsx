import { Trash2, X } from 'lucide-react'
import { useState } from 'react'
import type { Meal, MealInput, MealSlot, Member } from '../data/types'
import { findDish, parseIngredients, pastDishes, slotLabel, uniqueIngredients } from '../logic/meals'
import { fromKey } from '../logic/tasks'
import { Avatar } from './Avatar'
import { Chip } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, inputClass } from './ui'

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 mb-2 px-1 text-[13px] font-medium text-muted">{children}</p>
}

/** Hoja para decidir el plato de una comida. Solo el nombre es obligatorio. */
export function MealEditor({
  target,
  onClose,
  meal,
  history,
  members,
  me,
  onSave,
  onDelete,
}: {
  /** Día y momento que se edita; null = cerrado. */
  target: { date: string; slot: MealSlot } | null
  onClose: () => void
  meal?: Meal
  /** Comidas de semanas anteriores, para sugerir platos. */
  history: Meal[]
  members: Member[]
  me: string
  onSave: (input: MealInput) => void
  onDelete?: () => void
}) {
  if (!target) return null
  const day = fromKey(target.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })
  return (
    <Sheet open onClose={onClose} title={`${slotLabel(target.slot)} del ${day}`}>
      <Body key={meal?.id ?? target.date + target.slot} {...{ target, meal, history, members, me, onSave, onDelete, onClose }} />
    </Sheet>
  )
}

function Body({
  target,
  meal,
  history,
  members,
  me,
  onSave,
  onDelete,
  onClose,
}: {
  target: { date: string; slot: MealSlot }
  meal?: Meal
  history: Meal[]
  members: Member[]
  me: string
  onSave: (input: MealInput) => void
  onDelete?: () => void
  onClose: () => void
}) {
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
        className={inputClass}
        placeholder="Lentejas, pasta, pizza casera…"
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
        <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1">
          {dishes.slice(0, 8).map((m) => (
            <Chip key={m.id} active={false} onClick={() => onDish(m.dish)}>
              {m.dish}
            </Chip>
          ))}
        </div>
      )}

      <Label>Ingredientes (opcional)</Label>
      {ingredients.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {ingredients.map((i) => (
            <span key={i} className="inline-flex h-8 items-center gap-1 rounded-full bg-white pr-1 pl-3 text-[14px] shadow-soft">
              {i}
              <button
                type="button"
                aria-label={`Quitar ${i}`}
                onClick={() => setIngredients((cur) => cur.filter((x) => x !== i))}
                className="grid size-6 place-items-center rounded-full text-muted active:bg-sand-100"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        className={inputClass}
        placeholder="Escribe y pulsa Intro (o sepáralos con comas)"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && draft.trim()) {
            e.preventDefault()
            addDraft()
          }
        }}
        onBlur={addDraft}
        aria-label="Añadir ingrediente"
      />
      {suggested && <p className="mt-1 px-1 text-[12.5px] text-muted">Ingredientes de la última vez que hicisteis {suggested}.</p>}

      {members.length > 1 && (
        <>
          <Label>Quién cocina (opcional)</Label>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            <Chip active={!cook} onClick={() => setCook(null)}>
              Sin decidir
            </Chip>
            {members.map((m) => (
              <Chip key={m.uid} active={cook === m.uid} onClick={() => setCook(m.uid)}>
                <Avatar member={m} size={22} />
                {m.uid === me ? 'Yo' : m.displayName}
              </Chip>
            ))}
          </div>
        </>
      )}

      <Button type="submit" className="mt-5 w-full" disabled={!dish.trim()}>
        Guardar
      </Button>
      {meal && onDelete && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full text-danger"
          onClick={() => {
            onDelete()
            onClose()
          }}
        >
          <Trash2 size={17} />
          Quitar del menú
        </Button>
      )}
    </form>
  )
}
