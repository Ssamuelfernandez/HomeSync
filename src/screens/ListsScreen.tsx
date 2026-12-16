import { ChevronRight, Lock, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Fab } from '../components/Fab'
import { ListEditor } from '../components/ListEditor'
import { ListsTabs } from '../components/ListsTabs'
import { ScopeToggle } from '../components/ScopeToggle'
import { Card, EmptyState, Spinner } from '../components/ui'
import type { ShoppingList } from '../data/types'
import { listsInScope, pendingLabel } from '../logic/lists'
import { useActiveHousehold, useBackend, useScope } from '../state/app'
import { useListItems, useLists } from '../state/content'
import { Screen } from './AppLayout'

/** Tarjeta de una lista con lo que falta. */
export function ListCard({ list, compact = false }: { list: ShoppingList; compact?: boolean }) {
  const items = useListItems(list.id)
  const pending = items?.filter((i) => !i.checked).length ?? 0
  const total = items?.length ?? 0
  const preview = items
    ?.filter((i) => !i.checked)
    .slice(0, 3)
    .map((i) => i.text)
    .join(', ')
  return (
    <Link to={`/listas/${list.id}`} className="block">
      <Card className="flex items-center gap-3.5">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-sage-100 text-sage">
          <ShoppingBasket size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[15px] font-medium">{list.name}</p>
            {list.scope === 'personal' && <Lock size={13} className="shrink-0 text-muted" aria-label="Solo tuya" />}
          </div>
          <p className="truncate text-[13px] text-muted">
            {items === undefined ? ' ' : [list.store, pendingLabel(pending)].filter(Boolean).join(' · ')}
          </p>
          {!compact && preview && <p className="mt-0.5 truncate text-[13px] text-ink/70">{preview}</p>}
          {!compact && total > 0 && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory">
              <div className="h-full rounded-full bg-sage-300" style={{ width: `${((total - pending) / total) * 100}%` }} />
            </div>
          )}
        </div>
        <ChevronRight size={18} className="shrink-0 text-sand" />
      </Card>
    </Link>
  )
}

export function ListsScreen() {
  const all = useLists()
  const { lists } = useBackend()
  const { household, me } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const visible = listsInScope(all ?? [], scope, me.uid, showToggle)

  return (
    <Screen>
      <header className="pt-4">
        <h1 className="text-[28px] font-semibold tracking-tight">Listas</h1>
        <p className="text-[14px] text-muted">{scope === 'personal' && showToggle ? 'Tus listas personales' : 'La compra de casa'}</p>
      </header>

      <div className="mt-4 flex justify-center">
        <ListsTabs />
      </div>
      <div className="mt-3 flex justify-center">
        <ScopeToggle />
      </div>

      <div className="mt-6 space-y-2.5">
        {all === undefined ? (
          <div className="mt-10 flex justify-center text-sage">
            <Spinner />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<ShoppingBasket size={20} />}
            title="Sin listas todavía"
            text="Crea una por tienda o lugar: súper, farmacia, ferretería…"
          />
        ) : (
          visible.map((l) => <ListCard key={l.id} list={l} />)
        )}
      </div>

      <Fab onClick={() => setCreating(true)} label="Nueva lista" />

      <ListEditor
        open={creating}
        onClose={() => setCreating(false)}
        defaultScope={scope}
        showScope={showToggle}
        onSave={async (input) => {
          const id = await lists.createList(household.id, me.uid, input)
          navigate(`/listas/${id}`)
        }}
      />
    </Screen>
  )
}
