import { ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { ShoppingList } from '../data/types'
import { decideAdd } from '../logic/lists'
import type { Ingredient } from '../logic/meals'
import { useActiveHousehold, useBackend } from '../state/app'
import { Checkbox, Chip } from './Checkbox'
import { Sheet } from './Sheet'
import { useToast } from './Toast'
import { Button, Card, FormLabel } from './ui'

/** Pasar los ingredientes del menú a una lista de la compra, quitando lo que ya hay en casa. */
export function IngredientsToList({
  open,
  onClose,
  ingredients,
  lists,
}: {
  open: boolean
  onClose: () => void
  ingredients: Ingredient[]
  lists: ShoppingList[]
}) {
  if (!open) return null
  return (
    <Sheet open onClose={onClose} title="Pasar a la compra">
      <Body ingredients={ingredients} lists={lists} onClose={onClose} />
    </Sheet>
  )
}

function Body({ ingredients, lists, onClose }: { ingredients: Ingredient[]; lists: ShoppingList[]; onClose: () => void }) {
  const { lists: repo } = useBackend()
  const { household, me } = useActiveHousehold()
  const toast = useToast()
  const [off, setOff] = useState<Set<string>>(() => new Set())
  // Por defecto, la primera lista del hogar.
  const [listId, setListId] = useState<string | null>(() => (lists.find((l) => l.scope === 'household') ?? lists[0])?.id ?? null)
  const chosen = ingredients.filter((i) => !off.has(i.text))
  const target = lists.find((l) => l.id === listId)

  if (ingredients.length === 0) {
    return <p className="px-1 pb-2 text-[15px] text-muted">Los platos de esta semana no tienen ingredientes apuntados. Añádelos al editar cada plato.</p>
  }

  if (lists.length === 0) {
    return (
      <div className="px-1 pb-2">
        <p className="text-[15px] text-muted">Primero crea una lista de la compra.</p>
        <Link to="/listas" className="mt-3 inline-flex items-center gap-2 text-[14px] font-medium text-sage">
          <ShoppingBasket size={16} />
          Ir a Listas
        </Link>
      </div>
    )
  }

  const toggle = (text: string) =>
    setOff((cur) => {
      const next = new Set(cur)
      if (next.has(text)) next.delete(text)
      else next.add(text)
      return next
    })

  const submit = () => {
    if (!target || chosen.length === 0) return
    const hid = household.id
    // Miramos una vez lo que ya hay en la lista para no duplicar.
    // `done` evita repetir: al apuntar, la lista avisa otra vez de inmediato.
    let done = false
    const stop = repo.watchItems(hid, target.id, (items) => {
      if (done) return
      done = true
      queueMicrotask(() => stop())
      let added = 0
      let already = 0
      for (const ing of chosen) {
        const d = decideAdd(items, ing.text)
        if (d.kind === 'duplicate') already++
        else {
          added++
          if (d.kind === 'recheck') void repo.updateItem(hid, target.id, d.id, { checked: false, checkedBy: null })
          else void repo.addItem(hid, target.id, me.uid, ing.text)
        }
      }
      const msg = added === 1 ? `1 ingrediente apuntado en ${target.name}` : `${added} ingredientes apuntados en ${target.name}`
      toast(already ? `${msg} (${already} ya estaba${already === 1 ? '' : 'n'})` : msg)
    })
    onClose()
  }

  return (
    <div>
      <p className="mb-3 px-1 text-[15px] text-muted">Desmarca lo que ya tienes en casa.</p>
      <Card className="divide-y divide-line">
        {ingredients.map((i) => {
          const on = !off.has(i.text)
          return (
            <div key={i.text} className="flex min-h-[54px] items-center gap-1 pr-3.5 pl-1.5">
              <Checkbox checked={on} onChange={() => toggle(i.text)} label={i.text} />
              <button type="button" tabIndex={-1} onClick={() => toggle(i.text)} className="min-w-0 flex-1 self-stretch py-1.5 text-left">
                <span className={`block truncate text-[16px] leading-[21px] font-medium ${on ? '' : 'text-muted line-through'}`}>{i.text}</span>
                <span className="block truncate text-[13px] leading-[18px] text-muted">{i.dishes.join(', ')}</span>
              </button>
            </div>
          )
        })}
      </Card>

      {lists.length > 1 && (
        <>
          <FormLabel icon={<ShoppingBasket size={18} />}>A qué lista</FormLabel>
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5">
            {lists.map((l) => (
              <Chip key={l.id} active={l.id === listId} onClick={() => setListId(l.id)}>
                {l.name}
              </Chip>
            ))}
          </div>
        </>
      )}

      <Button className="mt-6 w-full" disabled={chosen.length === 0} onClick={submit}>
        Añadir {chosen.length} a {target?.name}
      </Button>
    </div>
  )
}
