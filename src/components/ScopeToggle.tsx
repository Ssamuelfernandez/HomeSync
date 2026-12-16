import { Home, User } from 'lucide-react'
import { useScope } from '../state/app'

export function ScopeToggle() {
  const { scope, setScope, showToggle } = useScope()
  if (!showToggle) return null
  const item = (value: typeof scope, label: string, Icon: typeof Home) => {
    const active = scope === value
    return (
      <button
        role="tab"
        aria-selected={active}
        onClick={() => setScope(value)}
        className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full text-[14px] font-medium transition-colors ${
          active ? 'bg-ink text-white' : 'text-muted'
        }`}
      >
        <Icon size={15} strokeWidth={2} />
        {label}
      </button>
    )
  }
  return (
    <div role="tablist" aria-label="Ver" className="flex w-full max-w-60 rounded-full bg-white p-1 shadow-soft">
      {item('household', 'Hogar', Home)}
      {item('personal', 'Mío', User)}
    </div>
  )
}
