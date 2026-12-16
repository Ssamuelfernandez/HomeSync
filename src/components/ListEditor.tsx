import { useState } from 'react'
import type { ListInput, Scope, ShoppingList } from '../data/types'
import { Chip, Switch } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, Field, inputClass } from './ui'

const SUGGESTIONS = ['Supermercado', 'Mercado', 'Farmacia', 'Droguería', 'Ferretería']

/** Hoja para crear o editar una lista. Solo el nombre es obligatorio. */
export function ListEditor({
  open,
  onClose,
  list,
  defaultScope,
  showScope,
  canChangeScope = true,
  onSave,
}: {
  open: boolean
  onClose: () => void
  list?: ShoppingList | null
  defaultScope: Scope
  showScope: boolean
  canChangeScope?: boolean
  onSave: (input: ListInput) => void
}) {
  if (!open) return null
  return (
    <Sheet open onClose={onClose} title={list ? 'Editar lista' : 'Nueva lista'}>
      <Body {...{ list, defaultScope, showScope: showScope && canChangeScope, onSave, onClose }} />
    </Sheet>
  )
}

function Body({
  list,
  defaultScope,
  showScope,
  onSave,
  onClose,
}: {
  list?: ShoppingList | null
  defaultScope: Scope
  showScope: boolean
  onSave: (input: ListInput) => void
  onClose: () => void
}) {
  const [name, setName] = useState(list?.name ?? '')
  const [store, setStore] = useState(list?.store ?? '')
  const [scope, setScope] = useState<Scope>(list?.scope ?? defaultScope)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!name.trim()) return
        onSave({ name: name.trim(), store: store.trim(), scope })
        onClose()
      }}
      className="space-y-4"
    >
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
        <div className="-mx-5 -mt-1 flex gap-2 overflow-x-auto px-5 pb-1">
          {SUGGESTIONS.map((s) => (
            <Chip key={s} active={false} onClick={() => setName(s)}>
              {s}
            </Chip>
          ))}
        </div>
      )}
      <Field label="Tienda o lugar (opcional)">
        <input className={inputClass} placeholder="Mercadona, el mercado del barrio…" value={store} maxLength={40} onChange={(e) => setStore(e.target.value)} />
      </Field>
      {showScope && (
        <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium">Solo para mí</p>
            <p className="text-[12.5px] text-muted">Nadie más del hogar la verá.</p>
          </div>
          <Switch checked={scope === 'personal'} onChange={(v) => setScope(v ? 'personal' : 'household')} label="Solo para mí" />
        </div>
      )}
      <Button type="submit" className="w-full" disabled={!name.trim()}>
        {list ? 'Guardar' : 'Crear lista'}
      </Button>
    </form>
  )
}
