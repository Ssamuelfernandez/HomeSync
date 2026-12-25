import { Check } from 'lucide-react'

/** Círculo para marcar como hecho / tachar. Ocupa 44 px para que sea fácil acertar. */
export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      className="grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-40"
    >
      <span
        className={`grid size-[26px] place-items-center rounded-full border-2 transition-colors ${
          checked ? 'border-sage bg-sage text-white' : 'border-sand bg-white'
        }`}
      >
        {checked && <Check size={16} strokeWidth={3} />}
      </span>
    </button>
  )
}

/** Fichas para elegir una opción (o varias). */
export function Chip({
  active,
  onClick,
  label,
  className = 'px-3.5 max-[379px]:px-3',
  children,
}: {
  active: boolean
  onClick: () => void
  /** Texto para lectores de pantalla si la ficha solo lleva una imagen. */
  label?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-[15px] font-semibold transition-colors max-[379px]:text-[14px] ${className} ${
        active ? 'bg-sage text-white' : 'bg-white text-ink'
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
      className={`tap h-[30px] w-[50px] shrink-0 rounded-full transition-colors ${checked ? 'bg-sage' : 'bg-sand'}`}
    >
      <span className={`absolute top-[3px] size-6 rounded-full bg-white shadow-soft transition-all ${checked ? 'left-[23px]' : 'left-[3px]'}`} />
    </button>
  )
}

/** Fila con un interruptor: qué hace y, debajo, una frase que lo aclara. */
export function SwitchRow({
  title,
  text,
  dot,
  checked,
  onChange,
}: {
  title: string
  text?: string
  /** Color que identifica la fila, por ejemplo el de un calendario. */
  dot?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex min-h-15 items-center gap-3 px-4 py-2.5">
      {dot && <span className="size-3 shrink-0 rounded-full" style={{ background: dot }} />}
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{title}</p>
        {text && <p className="text-[13px] leading-snug text-muted">{text}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  )
}
