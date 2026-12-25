import { House, UserRound } from 'lucide-react'
import type { Scope } from '../data/types'
import { useScope } from '../state/app'

const OPTIONS = [
  { value: 'household', label: 'Hogar', Icon: House, hint: 'Ver lo del hogar' },
  { value: 'personal', label: 'Mío', Icon: UserRound, hint: 'Ver solo lo mío' },
] satisfies { value: Scope; label: string; Icon: typeof House; hint: string }[]

/** Selector Hogar · Mío. Siempre arriba a la derecha; solo la opción activa lleva texto. */
export function ScopeToggle() {
  const { scope, setScope, showToggle } = useScope()
  if (!showToggle) return null
  return (
    <div role="group" aria-label="Qué ver" className="flex h-11 shrink-0 items-center rounded-full bg-track p-1">
      {OPTIONS.map(({ value, label, Icon, hint }) => {
        const active = scope === value
        return (
          <button
            key={value}
            aria-pressed={active}
            aria-label={active ? label : hint}
            onClick={() => setScope(value)}
            className={`tap flex h-9 items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold ${
              active ? 'bg-white pr-3.5 pl-2.5 text-ink max-[359px]:pr-3' : 'w-11 text-soft max-[359px]:w-9'
            }`}
          >
            <Icon size={17} strokeWidth={2.1} className={active ? 'text-sage' : ''} />
            {active && label}
          </button>
        )
      })}
    </div>
  )
}
