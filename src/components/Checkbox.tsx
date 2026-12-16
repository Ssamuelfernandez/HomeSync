import { Check } from 'lucide-react'

/** Círculo para marcar como hecho / tachar. */
export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
  size = 26,
}: {
  checked: boolean
  onChange: () => void
  label: string
  disabled?: boolean
  size?: number
}) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      className="grid shrink-0 place-items-center rounded-full p-1 disabled:opacity-40"
    >
      <span
        className={`grid place-items-center rounded-full border-2 transition-colors ${
          checked ? 'border-sage bg-sage text-white' : 'border-sand bg-white'
        }`}
        style={{ width: size, height: size }}
      >
        {checked && <Check size={size * 0.6} strokeWidth={3} />}
      </span>
    </button>
  )
}

/** Fichas para elegir una opción (o varias). */
export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-colors ${
        active ? 'bg-ink text-white' : 'bg-white text-ink shadow-soft'
      }`}
    >
      {children}
    </button>
  )
}

/** Interruptor sencillo. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-sage' : 'bg-sand-100'}`}
    >
      <span
        className={`absolute top-0.5 size-6 rounded-full bg-white shadow-soft transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`}
      />
    </button>
  )
}
