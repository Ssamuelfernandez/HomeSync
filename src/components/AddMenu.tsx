import { type Kind, KINDS } from './kinds'
import { Sheet } from './Sheet'

type Addable = 'task' | 'event' | 'item' | 'meal' | 'note'

const OPTIONS: { value: Addable; kind: Kind; title: string; text: string }[] = [
  { value: 'task', kind: 'task', title: 'Tarea', text: 'Algo por hacer' },
  { value: 'event', kind: 'plan', title: 'Plan', text: 'Cita o evento' },
  { value: 'item', kind: 'shop', title: 'Compra', text: 'A una lista' },
  { value: 'meal', kind: 'meal', title: 'Plato', text: 'Al menú semanal' },
  { value: 'note', kind: 'note', title: 'Nota', text: 'Algo que recordar' },
]

/** Lo que se abre con el "+": las cinco cosas que se pueden añadir, cada una con su color. */
export function AddMenu({ onPick, onClose }: { onPick: (value: Addable) => void; onClose: () => void }) {
  return (
    <Sheet open onClose={onClose} title="¿Qué quieres añadir?">
      <div className="grid grid-cols-2 gap-2.5">
        {OPTIONS.map(({ value, kind, title, text }) => {
          const { Icon, tone } = KINDS[kind]
          return (
            <button
              key={value}
              onClick={() => onPick(value)}
              className={`flex min-h-[104px] flex-col justify-between gap-2 rounded-card p-4 text-left active:brightness-95 last:col-span-2 last:min-h-0 last:flex-row last:items-center last:justify-start last:gap-3 ${tone}`}
            >
              <Icon size={26} strokeWidth={1.9} className="shrink-0" />
              <span>
                <span className="block text-[16px] leading-5 font-semibold text-ink">{title}</span>
                <span className="block text-[13px] leading-[18px] text-soft">{text}</span>
              </span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
