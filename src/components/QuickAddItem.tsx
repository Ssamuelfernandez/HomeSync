import { useState } from 'react'
import { useMatch } from 'react-router'
import { decideAdd, listsInScope } from '../logic/lists'
import { useActiveHousehold, useBackend, useScope } from '../state/app'
import { useLists } from '../state/content'
import { Chip } from './Checkbox'
import { Sheet } from './Sheet'
import { useToast } from './Toast'
import { Button, EmptyState, titleInputClass } from './ui'

/** Apuntar algo rápido en una lista desde cualquier pantalla. */
export function QuickAddItem({ onClose, onNewList }: { onClose: () => void; onNewList: () => void }) {
  const { lists: repo } = useBackend()
  const { household, me } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const all = useLists()
  const here = useMatch('/listas/:listId')?.params.listId
  const toast = useToast()
  const [picked, setPicked] = useState<string | null>(null)
  const [text, setText] = useState('')

  if (!all) return null
  // Si se está dentro de una lista, esa va la primera aunque sea de la otra vista.
  const lists = listsInScope(all, scope, me.uid, showToggle)
  const open = all.find((l) => l.id === here)
  if (open && !lists.includes(open)) lists.unshift(open)
  const target = lists.find((l) => l.id === picked) ?? open ?? lists[0]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value || !target) return
    // Para no duplicar, miramos lo que ya hay en la lista una sola vez.
    // `done` evita repetir: al apuntar, la lista avisa otra vez de inmediato.
    let done = false
    const off = repo.watchItems(household.id, target.id, (items) => {
      if (done) return
      done = true
      queueMicrotask(() => off())
      const d = decideAdd(items, value)
      if (d.kind === 'duplicate') toast(`Ya estaba en ${target.name}`)
      else {
        if (d.kind === 'recheck') void repo.updateItem(household.id, target.id, d.id, { checked: false, checkedBy: null })
        else void repo.addItem(household.id, target.id, me.uid, value)
        toast(`Apuntado en ${target.name}`)
      }
    })
    // La hoja sigue abierta para apuntar varias cosas seguidas.
    setText('')
  }

  return (
    <Sheet open onClose={onClose} title="Añadir a la compra">
      {target ? (
        <form onSubmit={submit}>
          <input className={titleInputClass} placeholder="Leche, pan, detergente…" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} autoFocus aria-label="Qué hay que comprar" />
          {lists.length > 1 && (
            <div className="no-scrollbar -mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5">
              {lists.map((l) => (
                <Chip key={l.id} active={l.id === target.id} onClick={() => setPicked(l.id)}>
                  {l.name}
                </Chip>
              ))}
            </div>
          )}
          <Button type="submit" className="mt-6 w-full" disabled={!text.trim()}>
            Añadir a {target.name}
          </Button>
        </form>
      ) : (
        <>
          <EmptyState kind="shop" title="Primero, una lista" text="Crea una por tienda o lugar: súper, farmacia, ferretería…" />
          <Button className="mt-4 w-full" onClick={onNewList}>
            Crear lista
          </Button>
        </>
      )}
    </Sheet>
  )
}
