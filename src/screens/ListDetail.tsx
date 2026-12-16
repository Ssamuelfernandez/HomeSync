import { ChevronDown, ChevronLeft, Lock, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Checkbox } from '../components/Checkbox'
import { ListEditor } from '../components/ListEditor'
import { Sheet, SheetAction } from '../components/Sheet'
import { useToast } from '../components/Toast'
import { Button, Card, inputClass, Spinner } from '../components/ui'
import type { ListItem } from '../data/types'
import { decideAdd, pendingLabel, splitItems } from '../logic/lists'
import { useActiveHousehold, useBackend, useScope } from '../state/app'
import { useListItems, useLists } from '../state/content'
import { Screen } from './AppLayout'

export function ListDetail() {
  const { listId = '' } = useParams()
  const all = useLists()
  const items = useListItems(listId)
  const { lists } = useBackend()
  const { household, me, members } = useActiveHousehold()
  const { showToggle } = useScope()
  const toast = useToast()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const [text, setText] = useState('')
  const [menu, setMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [itemMenu, setItemMenu] = useState<ListItem | null>(null)
  const [itemText, setItemText] = useState('')
  const [showChecked, setShowChecked] = useState(true)

  const list = all?.find((l) => l.id === listId)
  const hid = household.id
  const shared = list?.scope === 'household' && members.length > 1

  // La lista ya no existe (la han borrado): volvemos a Listas.
  useEffect(() => {
    if (all && !list) navigate('/listas', { replace: true })
  }, [all, list, navigate])

  if (!list || !items) {
    return (
      <Screen>
        <div className="mt-24 flex justify-center text-sage">
          <Spinner />
        </div>
      </Screen>
    )
  }

  const { pending, checked } = splitItems(items)

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    const d = decideAdd(items, value)
    if (d.kind === 'duplicate') toast('Ya está en la lista')
    else if (d.kind === 'recheck') void lists.updateItem(hid, list.id, d.id, { checked: false, checkedBy: null })
    else void lists.addItem(hid, list.id, me.uid, value)
    setText('')
    inputRef.current?.focus()
  }

  const toggle = (i: ListItem) =>
    void lists.updateItem(hid, list.id, i.id, i.checked ? { checked: false, checkedBy: null } : { checked: true, checkedBy: me.uid })

  const row = (i: ListItem) => {
    const by = shared ? members.find((m) => m.uid === i.addedBy) : null
    return (
      <div key={i.id} className="flex items-center gap-1.5 py-1 pr-1 pl-2">
        <Checkbox checked={i.checked} onChange={() => toggle(i)} label={i.checked ? `Devolver ${i.text}` : `Tachar ${i.text}`} size={24} />
        <button onClick={() => toggle(i)} className="min-w-0 flex-1 py-2 text-left">
          <span className={`block truncate text-[15px] ${i.checked ? 'text-muted line-through' : ''}`}>{i.text}</span>
        </button>
        {by && <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: by.color }} title={`Lo apuntó ${by.displayName}`} />}
        <button
          aria-label={`Opciones de ${i.text}`}
          onClick={() => {
            setItemText(i.text)
            setItemMenu(i)
          }}
          className="grid size-9 shrink-0 place-items-center rounded-full text-sand active:bg-ivory"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
    )
  }

  return (
    <Screen>
      <header className="flex items-center gap-1 pt-3">
        <button aria-label="Volver" onClick={() => navigate('/listas')} className="-ml-2 grid size-10 place-items-center rounded-full active:bg-white">
          <ChevronLeft size={22} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h1 className="truncate text-[24px] leading-tight font-semibold tracking-tight">{list.name}</h1>
            {list.scope === 'personal' && <Lock size={15} className="shrink-0 text-muted" aria-label="Solo tuya" />}
          </div>
          <p className="truncate text-[13px] text-muted">{[list.store, pendingLabel(pending.length)].filter(Boolean).join(' · ')}</p>
        </div>
        <button aria-label="Opciones de la lista" onClick={() => setMenu(true)} className="grid size-10 place-items-center rounded-full active:bg-white">
          <MoreHorizontal size={20} />
        </button>
      </header>

      <form onSubmit={add} className="sticky top-0 z-10 -mx-5 mt-4 flex gap-2 bg-ivory px-5 py-2">
        <input
          ref={inputRef}
          className={inputClass}
          placeholder="Apuntar algo…"
          value={text}
          maxLength={80}
          onChange={(e) => setText(e.target.value)}
          enterKeyHint="done"
          aria-label="Nuevo artículo"
        />
        <button type="submit" aria-label="Añadir" disabled={!text.trim()} className="grid size-12 shrink-0 place-items-center rounded-full bg-sage text-white disabled:bg-sage-300">
          <Plus size={22} />
        </button>
      </form>

      {pending.length === 0 && checked.length === 0 ? (
        <p className="mt-10 px-6 text-center text-[14px] text-muted">Lista vacía. Escribe arriba y pulsa Intro para ir apuntando.</p>
      ) : (
        <>
          {pending.length > 0 ? (
            <Card className="mt-2 divide-y divide-line p-0">{pending.map(row)}</Card>
          ) : (
            <p className="mt-6 text-center text-[14px] text-muted">¡Todo comprado! 🎉</p>
          )}

          {checked.length > 0 && (
            <section className="mt-6">
              <div className="mb-2 flex items-center justify-between px-1">
                <button onClick={() => setShowChecked(!showChecked)} className="flex items-center gap-1 text-[15px] font-medium text-muted">
                  En el carro ({checked.length})
                  <ChevronDown size={17} className={`transition-transform ${showChecked ? '' : '-rotate-90'}`} />
                </button>
                <button
                  onClick={() => {
                    void lists.deleteItems(hid, list.id, checked.map((i) => i.id))
                    toast('Lista limpia')
                  }}
                  className="rounded-full bg-white px-3 py-1 text-[13px] font-medium shadow-soft active:bg-sand-100"
                >
                  Vaciar
                </button>
              </div>
              {showChecked && <Card className="divide-y divide-line p-0">{checked.map(row)}</Card>}
            </section>
          )}
        </>
      )}

      {/* Opciones de la lista */}
      <Sheet open={menu} onClose={() => setMenu(false)} title={list.name}>
        <SheetAction
          icon={<Pencil size={18} />}
          onClick={() => {
            setMenu(false)
            setEditing(true)
          }}
        >
          Editar lista
        </SheetAction>
        <SheetAction
          icon={<Trash2 size={18} />}
          danger
          onClick={() => {
            setMenu(false)
            setConfirmDelete(true)
          }}
        >
          Borrar lista
        </SheetAction>
      </Sheet>

      <ListEditor
        open={editing}
        onClose={() => setEditing(false)}
        list={list}
        defaultScope={list.scope}
        showScope={showToggle}
        canChangeScope={list.ownerId === me.uid}
        onSave={(input) => void lists.updateList(hid, list.id, input)}
      />

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title={`¿Borrar ${list.name}?`}>
        <p className="mb-4 px-1 text-[14px] text-muted">
          Se borrará con todo lo apuntado{list.scope === 'household' ? ', también para el resto del hogar' : ''}.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(false)}>
            Cancelar
          </Button>
          <Button
            className="flex-1 !bg-danger"
            onClick={() => {
              setConfirmDelete(false)
              navigate('/listas', { replace: true })
              lists.deleteList(hid, list.id).then(
                () => toast('Lista borrada'),
                () => toast('No se pudo borrar la lista'),
              )
            }}
          >
            Borrar
          </Button>
        </div>
      </Sheet>

      {/* Opciones de un artículo */}
      <Sheet open={!!itemMenu} onClose={() => setItemMenu(null)} title="Artículo">
        {itemMenu && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (itemText.trim() && itemText.trim() !== itemMenu.text) void lists.updateItem(hid, list.id, itemMenu.id, { text: itemText.trim() })
              setItemMenu(null)
            }}
          >
            <input className={inputClass} value={itemText} maxLength={80} onChange={(e) => setItemText(e.target.value)} aria-label="Texto" />
            {shared && (
              <p className="mt-2 px-1 text-[13px] text-muted">
                {itemMenu.addedBy === me.uid
                  ? 'Lo apuntaste tú'
                  : `Lo apuntó ${members.find((m) => m.uid === itemMenu.addedBy)?.displayName ?? 'alguien que ya no está'}`}
                {itemMenu.checked && itemMenu.checkedBy
                  ? itemMenu.checkedBy === me.uid
                    ? ' · lo tachaste tú'
                    : ` · lo tachó ${members.find((m) => m.uid === itemMenu.checkedBy)?.displayName ?? 'alguien'}`
                  : ''}
              </p>
            )}
            <Button type="submit" className="mt-4 w-full" disabled={!itemText.trim()}>
              Guardar
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="mt-2 w-full text-danger"
              onClick={() => {
                void lists.deleteItems(hid, list.id, [itemMenu.id])
                setItemMenu(null)
              }}
            >
              <Trash2 size={17} />
              Quitar de la lista
            </Button>
          </form>
        )}
      </Sheet>
    </Screen>
  )
}
