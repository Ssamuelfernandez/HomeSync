import { useState } from 'react'
import type { ListInput, Scope, ShoppingList } from '../data/types'
import { Chip, SwitchRow } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, Card, Field, inputClass } from './ui'

const SUGGESTIONS = ['Supermercado', 'Mercado', 'Farmacia', 'Droguería', 'Ferretería']

/** Hoja para crear o editar una lista. Solo el nombre es obligatorio. */
export function ListEditor({
  onClose,
  list,
  defaultScope,
  showScope,
  onSave,
}: {
  onClose: () => void
  /** Si viene, se edita; si no, se crea. */
  list?: ShoppingList
  defaultScope: Scope
  showScope: boolean
  onSave: (input: ListInput) => void
}) {
  const [name, setName] = useState(list?.name ?? '')
  const [store, setStore] = useState(list?.store ?? '')
  const [scope, setScope] = useState<Scope>(list?.scope ?? defaultScope)
  return (
    <Sheet open onClose={onClose} title={list ? 'Editar lista' : 'Nueva lista'}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          onSave({ name: name.trim(), store: store.trim(), scope })
          onClose()
        }}
        className="space-y-5"
      >
        <div>
          <Field label="Nombre">
            <input
              className={inputClass}
              placeholder="Compra de la semana"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              autoFocus={!list}
            />
          </Field>
          {!list && !name && (
            <div className="no-scrollbar -mx-5 mt-2.5 flex gap-1.5 overflow-x-auto px-5">
              {SUGGESTIONS.map((s) => (
                <Chip key={s} active={false} onClick={() => setName(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          )}
        </div>
        <Field label="Tienda o lugar (opcional)">
          <input className={inputClass} placeholder="Mercadona, el mercado del barrio…" value={store} maxLength={40} onChange={(e) => setStore(e.target.value)} />
        </Field>
        {showScope && (
          <Card>
            <SwitchRow title="Solo para mí" text="Nadie más del hogar la verá." checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} />
          </Card>
        )}
        <Button type="submit" className="w-full" disabled={!name.trim()}>
          {list ? 'Guardar lista' : 'Crear lista'}
        </Button>
      </form>
    </Sheet>
  )
}
