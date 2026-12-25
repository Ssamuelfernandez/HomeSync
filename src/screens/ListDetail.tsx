import { Lock, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Avatar } from '../components/Avatar'
import { Checkbox } from '../components/Checkbox'
import { BackHeader } from '../components/Headers'
import { InlineAdd } from '../components/InlineAdd'
import { ListEditor } from '../components/ListEditor'
import { Sheet, SheetAction } from '../components/Sheet'
import { useToast } from '../components/Toast'
import { Button, Card, inputClass, Loading, Progress, SectionTitle } from '../components/ui'
import type { ListItem } from '../data/types'
import { decideAdd, listDetail, splitItems } from '../logic/lists'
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
  const [menu, setMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [itemMenu, setItemMenu] = useState<ListItem | null>(null)
  const [itemText, setItemText] = useState('')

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
        <Loading />
      </Screen>
    )
  }

  const { pending, checked } = splitItems(items)

  const add = (value: string) => {
    const d = decideAdd(items, value)
    if (d.kind === 'duplicate') toast('Ya está en la lista')
    else if (d.kind === 'recheck') void lists.updateItem(hid, list.id, d.id, { checked: false, checkedBy: null })
    else void lists.addItem(hid, list.id, me.uid, value)
  }

  const toggle = (i: ListItem) =>
    void lists.updateItem(hid, list.id, i.id, i.checked ? { checked: false, checkedBy: null } : { checked: true, checkedBy: me.uid })

  const row = (i: ListItem) => {
    const by = shared ? members.find((m) => m.uid === i.addedBy) : null
    return (
      <div key={i.id} className="flex min-h-[54px] items-center gap-1 pl-1.5">
        <Checkbox checked={i.checked} onChange={() => toggle(i)} label={i.checked ? `Devolver ${i.text}` : `Tachar ${i.text}`} />
        {/* En la tienda se toca toda la fila, no solo el círculo. */}
        <button onClick={() => toggle(i)} tabIndex={-1} className="flex min-w-0 flex-1 items-center gap-3 self-stretch py-2 text-left">
          <span className={`line-clamp-2 min-w-0 flex-1 text-[16px] leading-[22px] font-medium ${i.checked ? 'text-muted line-through' : ''}`}>{i.text}</span>
          {by && <Avatar member={by} size={26} />}
        </button>
        <button
          aria-label={`Opciones de ${i.text}`}
          onClick={() => {
            setItemText(i.text)
            setItemMenu(i)
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full text-faint active:bg-ivory"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
    )
  }

  return (
    <Screen>
      <BackHeader
        fallback="/listas"
        title={
          <>
            <span className="truncate">{list.name}</span>
            {list.scope === 'personal' && showToggle && <Lock size={16} className="shrink-0 text-muted" aria-label="Solo tuya" />}
          </>
        }
        detail={listDetail(list.store, pending.length, items.length)}
        action={
          <button aria-label="Opciones de la lista" onClick={() => setMenu(true)} className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full active:bg-track">
            <MoreHorizontal size={22} />
          </button>
        }
      />

      {items.length > 0 && (
        <div className="mt-3.5">
          <Progress value={checked.length} total={items.length} label={`${checked.length} de ${items.length} cosas en el carro`} />
        </div>
      )}

      <div className="sticky top-0 z-10 -mx-5 bg-ivory px-5 pt-3.5 pb-2.5">
        <InlineAdd placeholder="Añadir a la lista" label="Nuevo artículo" submitLabel="Añadir a la lista" maxLength={80} Icon={Plus} onAdd={add} />
      </div>

      {items.length === 0 ? (
        <p className="mt-8 px-6 text-center text-[15px] text-muted">Escribe arriba lo que haga falta y pulsa Intro para seguir apuntando.</p>
      ) : pending.length > 0 ? (
        <Card className="mt-1 divide-y divide-line">{pending.map(row)}</Card>
      ) : (
        <p className="mt-5 text-center text-[16px] font-semibold text-sage">Todo comprado</p>
      )}

      {checked.length > 0 && (
        <section>
          <SectionTitle
            action={
              <button
                onClick={() => {
                  void lists.deleteItems(hid, list.id, checked.map((i) => i.id))
                  toast('Carro vacío')
                }}
                className="min-h-11 px-1 text-[14px] font-semibold text-sage"
              >
                Vaciar
              </button>
            }
          >
            En el carro
          </SectionTitle>
          <Card className="divide-y divide-line">{checked.map(row)}</Card>
        </section>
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

      {editing && (
        <ListEditor
          onClose={() => setEditing(false)}
          list={list}
          defaultScope={list.scope}
          showScope={showToggle && list.ownerId === me.uid}
          onSave={(input) => void lists.updateList(hid, list.id, input)}
        />
      )}

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title={`¿Borrar ${list.name}?`}>
        <p className="mb-4 px-1 text-[15px] text-muted">
          Se borrará con todo lo apuntado{list.scope === 'household' ? ', también para el resto del hogar' : ''}.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(false)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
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
              <p className="mt-2 px-1 text-[14px] text-muted">
                {itemMenu.addedBy === me.uid
                  ? 'Lo apuntaste tú'
                  : `Lo apuntó ${members.find((m) => m.uid === itemMenu.addedBy)?.displayName ?? 'alguien que ya no está'}`}
                {itemMenu.checked && itemMenu.checkedBy
                  ? itemMenu.checkedBy === me.uid
                    ? ' y lo tachaste tú'
                    : ` y lo tachó ${members.find((m) => m.uid === itemMenu.checkedBy)?.displayName ?? 'alguien'}`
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
