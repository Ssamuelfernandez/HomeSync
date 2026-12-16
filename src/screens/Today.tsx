import { CalendarDays, CheckSquare, ChevronLeft, ChevronRight, Coffee, ShoppingBasket, UtensilsCrossed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar } from '../components/Avatar'
import { Chip } from '../components/Checkbox'
import { DayStrip } from '../components/DayStrip'
import { Fab } from '../components/Fab'
import { ScopeToggle } from '../components/ScopeToggle'
import { Sheet, SheetAction } from '../components/Sheet'
import { TaskEditor } from '../components/TaskEditor'
import { TaskRow } from '../components/TaskRow'
import { useToast } from '../components/Toast'
import { Button, Card, EmptyState, inputClass, SectionTitle } from '../components/ui'
import type { Task } from '../data/types'
import { addDays, greeting, isSameDay, longDate, monthYear, weekOf } from '../logic/dates'
import { decideAdd, listsInScope } from '../logic/lists'
import { dayKey, dueLabel, pendingCountByDay, tasksForDay, tasksInScope } from '../logic/tasks'
import { useActiveHousehold, useBackend, useScope } from '../state/app'
import { useLists } from '../state/content'
import { useTasks } from '../state/content'
import { useTaskActions } from '../state/taskActions'
import { ListCard } from './ListsScreen'
import { Screen } from './AppLayout'

export function Today() {
  const { me, household, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const allTasks = useTasks()
  const allLists = useLists()
  const actions = useTaskActions()
  const navigate = useNavigate()
  const [now] = useState(() => new Date())
  const [selected, setSelected] = useState(now)
  const [adding, setAdding] = useState<null | 'menu' | 'task' | 'item'>(null)
  const [editing, setEditing] = useState<Task | null>(null)
  const isToday = isSameDay(selected, now)
  const personal = scope === 'personal' && showToggle
  const today = dayKey(now)
  const selectedKey = dayKey(selected)

  const tasks = useMemo(() => tasksInScope(allTasks ?? [], scope, me.uid, showToggle), [allTasks, scope, me.uid, showToggle])
  const rows = useMemo(() => tasksForDay(tasks, selectedKey, today), [tasks, selectedKey, today])
  const indicators = useMemo(() => pendingCountByDay(tasks, weekOf(selected), today), [tasks, selected, today])
  const someday = tasks.filter((t) => !t.done && !t.due).length
  const lists = listsInScope(allLists ?? [], scope, me.uid, showToggle)

  // Una tarea nueva desde Hoy cae en el día elegido (o hoy, si el elegido ya pasó).
  const newTaskDue = selectedKey < today ? today : selectedKey

  return (
    <Screen>
      <header className="flex items-start justify-between pt-4">
        <div className="min-w-0">
          <p className="text-[14px] text-muted">{longDate(now)}</p>
          <p className="mt-2 text-[17px] text-ink/80">{greeting(now)},</p>
          <h1 className="truncate text-[30px] leading-tight font-semibold tracking-tight">{me.displayName}</h1>
          <p className="mt-0.5 truncate text-[14px] text-muted">{household.name}</p>
        </div>
        <Link to="/hogar/perfil" aria-label="Mi perfil" className="ml-3 shrink-0">
          <Avatar member={me} size={44} />
        </Link>
      </header>

      <div className="mt-5 flex justify-center">
        <ScopeToggle />
      </div>

      <div className="mt-5 mb-3 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-medium">{monthYear(selected)}</h2>
        <div className="flex items-center gap-1">
          {!isToday && (
            <button onClick={() => setSelected(now)} className="mr-1 rounded-full bg-white px-3 py-1 text-[13px] font-medium shadow-soft">
              Hoy
            </button>
          )}
          <button aria-label="Semana anterior" onClick={() => setSelected(addDays(selected, -7))} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Semana siguiente" onClick={() => setSelected(addDays(selected, 7))} className="grid size-8 place-items-center rounded-full text-muted active:bg-white">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <DayStrip selected={selected} onSelect={setSelected} today={now} indicators={indicators} />

      <SectionTitle
        action={
          <Link to="/tareas" className="text-[13px] font-medium text-sage">
            Ver todas
          </Link>
        }
      >
        Tareas
      </SectionTitle>
      {rows.length > 0 ? (
        <Card className="divide-y divide-line p-0">
          {rows.map(({ task, kind }) => (
            <TaskRow
              key={task.id}
              task={task}
              kind={kind}
              members={members}
              today={today}
              showDue={kind === 'overdue'}
              onToggle={() => actions.toggle(task)}
              onOpen={() => setEditing(task)}
            />
          ))}
        </Card>
      ) : (
        <EmptyState
          icon={<CheckSquare size={20} />}
          title={personal ? 'Nada pendiente para ti' : 'Todo en orden por casa'}
          text={selectedKey < today ? 'Ese día no se marcó nada como hecho.' : isToday ? 'Nada para hoy. ¡A disfrutar!' : 'Nada apuntado para ese día.'}
        />
      )}
      {isToday && someday > 0 && (
        <Link to="/tareas" className="mt-2 flex items-center gap-2 px-2 text-[13px] text-muted">
          <Coffee size={15} className="text-sage" />
          {someday === 1 ? 'Hay 1 tarea sin prisa' : `Hay ${someday} tareas sin prisa`}, por si te sobra un rato.
        </Link>
      )}

      <SectionTitle
        action={
          lists.length > 0 && (
            <Link to="/listas" className="text-[13px] font-medium text-sage">
              Ver listas
            </Link>
          )
        }
      >
        Compra
      </SectionTitle>
      {lists.length > 0 ? (
        <div className="space-y-2">
          {lists.slice(0, 3).map((l) => (
            <ListCard key={l.id} list={l} compact />
          ))}
        </div>
      ) : (
        <Link to="/listas" className="block">
          <EmptyState icon={<ShoppingBasket size={20} />} title="Sin listas" text="Crea una lista por tienda y compartidla al instante." />
        </Link>
      )}

      <SectionTitle>Calendario</SectionTitle>
      <EmptyState
        icon={<CalendarDays size={20} />}
        title="Sin planes"
        text={personal ? 'Tus citas y eventos aparecerán aquí.' : 'Los eventos de casa aparecerán aquí.'}
      />

      <SectionTitle>Comida</SectionTitle>
      <EmptyState icon={<UtensilsCrossed size={20} />} title="Menú sin decidir" text="Pronto podréis planificar las comidas de la semana." />

      <Fab onClick={() => setAdding('menu')} />

      <Sheet open={adding === 'menu'} onClose={() => setAdding(null)} title="Añadir">
        <SheetAction icon={<CheckSquare size={18} />} onClick={() => setAdding('task')} hint={dueLabel(newTaskDue, today)}>
          Tarea
        </SheetAction>
        <SheetAction
          icon={<ShoppingBasket size={18} />}
          onClick={() => (lists.length ? setAdding('item') : navigate('/listas'))}
          hint={lists.length ? undefined : 'Primero crea una lista'}
        >
          Algo para la compra
        </SheetAction>
      </Sheet>

      <TaskEditor
        open={adding === 'task' || !!editing}
        onClose={() => {
          setAdding(null)
          setEditing(null)
        }}
        task={editing}
        defaults={{ due: newTaskDue, scope }}
        members={members}
        me={me.uid}
        showScope={showToggle}
        onSave={(input) => actions.save(input, editing)}
        onDelete={editing ? () => actions.remove(editing) : undefined}
      />

      <QuickAddItem open={adding === 'item'} onClose={() => setAdding(null)} lists={lists} />
    </Screen>
  )
}

/** Apuntar algo rápido en una lista sin salir de Hoy. */
function QuickAddItem({ open, onClose, lists }: { open: boolean; onClose: () => void; lists: { id: string; name: string }[] }) {
  const { lists: repo } = useBackend()
  const { household, me } = useActiveHousehold()
  const toast = useToast()
  const [listId, setListId] = useState<string | null>(null)
  const [text, setText] = useState('')
  const target = listId && lists.some((l) => l.id === listId) ? listId : (lists[0]?.id ?? null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value || !target) return
    const name = lists.find((l) => l.id === target)?.name
    // Para no duplicar, miramos lo que ya hay en la lista una sola vez.
    const off = repo.watchItems(household.id, target, (items) => {
      queueMicrotask(() => off())
      const d = decideAdd(items, value)
      if (d.kind === 'duplicate') toast(`Ya estaba en ${name}`)
      else {
        if (d.kind === 'recheck') void repo.updateItem(household.id, target, d.id, { checked: false, checkedBy: null })
        else void repo.addItem(household.id, target, me.uid, value)
        toast(`Apuntado en ${name}`)
      }
    })
    setText('')
  }

  return (
    <Sheet open={open} onClose={onClose} title="Apuntar para la compra">
      <form onSubmit={submit}>
        <input className={inputClass} placeholder="Leche, pan, detergente…" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} autoFocus aria-label="Artículo" />
        {lists.length > 1 && (
          <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
            {lists.map((l) => (
              <Chip key={l.id} active={l.id === target} onClick={() => setListId(l.id)}>
                {l.name}
              </Chip>
            ))}
          </div>
        )}
        <Button type="submit" className="mt-4 w-full" disabled={!text.trim()}>
          Apuntar
        </Button>
      </form>
    </Sheet>
  )
}
