import { Check, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { ListTabs, PageHeader } from '../components/Headers'
import { KindTile } from '../components/KindTile'
import { DashedButton, EmptyState, Loading, Progress } from '../components/ui'
import type { ShoppingList } from '../data/types'
import { listsInScope } from '../logic/lists'
import { useActiveHousehold, useScope } from '../state/app'
import { useListItems, useLists } from '../state/content'
import { useEditors } from '../state/editors'
import { Screen } from './AppLayout'

/** Cuántas cosas se enseñan en la tarjeta antes de "y 2 más". */
const PREVIEW = 2

/** Tarjeta de una lista: cuántas cosas faltan, cuáles y cuánto se ha cogido ya. */
function ListCard({ list, shared }: { list: ShoppingList; shared: boolean }) {
  const items = useListItems(list.id)
  const pending = items?.filter((i) => !i.checked) ?? []
  const total = items?.length ?? 0
  const complete = total > 0 && pending.length === 0
  // Con una de más no se ahorra nada diciendo "y 1 más": se enseña.
  const shown = pending.length === PREVIEW + 1 ? pending : pending.slice(0, PREVIEW)
  const rest = pending.length - shown.length
  const detail = complete ? 'Todo comprado' : list.store || (list.scope === 'personal' && shared ? 'Solo la ves tú' : items && total === 0 ? 'Lista vacía' : '')

  return (
    <Link to={`/listas/${list.id}`} className="flex flex-col gap-3 rounded-card bg-white p-4 shadow-soft active:bg-white/70">
      <span className="flex items-center gap-3">
        {complete ? (
          <span className="grid size-11 shrink-0 place-items-center rounded-[0.875rem] bg-sage-100 text-sage">
            <Check size={23} strokeWidth={2.4} />
          </span>
        ) : (
          <KindTile kind="shop" size={44} />
        )}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[17px] leading-[22px] font-semibold tracking-tight">{list.name}</span>
          {detail && <span className="block truncate text-[14px] leading-[19px] text-muted">{detail}</span>}
        </span>
        {pending.length > 0 ? (
          <span className="shrink-0 text-right">
            <span className="block text-[22px] leading-6 font-bold tracking-tight">{pending.length}</span>
            <span className="block text-[12px] leading-[15px] text-muted">por coger</span>
          </span>
        ) : (
          <ChevronRight size={20} className="shrink-0 text-faint" />
        )}
      </span>
      {shown.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {shown.map((i) => (
            <span key={i.id} className="max-w-full truncate rounded-full bg-ivory px-3 py-1 text-[13px] leading-5">
              {i.text}
            </span>
          ))}
          {rest > 0 && <span className="rounded-full bg-ivory px-3 py-1 text-[13px] leading-5">y {rest} más</span>}
        </span>
      )}
      {!complete && total > pending.length && <Progress value={total - pending.length} total={total} label={`${total - pending.length} de ${total} cosas en el carro`} />}
    </Link>
  )
}

export function ListsScreen() {
  const all = useLists()
  const { me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const { open } = useEditors()
  const visible = listsInScope(all ?? [], scope, me.uid, showToggle)

  return (
    <Screen>
      <PageHeader>
        <ListTabs />
      </PageHeader>

      {all === undefined ? (
        <Loading />
      ) : (
        <div className="mt-4 space-y-3">
          {visible.length === 0 && (
            <EmptyState
              kind="shop"
              title="Sin listas todavía"
              text={scope === 'personal' ? 'Las que crees aquí solo las ves tú.' : 'Crea una por tienda o lugar: súper, farmacia, ferretería…'}
            />
          )}
          {visible.map((l) => (
            <ListCard key={l.id} list={l} shared={members.length > 1} />
          ))}
          <DashedButton className="min-h-14 justify-center" onClick={() => open({ kind: 'list' })}>
            Nueva lista
          </DashedButton>
        </div>
      )}
    </Screen>
  )
}
