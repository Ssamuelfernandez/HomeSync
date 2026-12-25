import { ChevronRight, Plus } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { KindTile } from './KindTile'
import type { Kind } from './kinds'
import { Logo } from './Logo'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-sage text-white active:bg-sage/90 disabled:bg-sage-300',
  secondary: 'bg-white text-ink shadow-soft active:bg-track disabled:text-muted',
  ghost: 'bg-transparent text-ink active:bg-track disabled:text-muted',
  danger: 'bg-danger text-white active:bg-danger/90',
}

const sizes = {
  md: 'min-h-13 px-5 text-[16px]',
  sm: 'min-h-11 px-4 text-[14px]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors ${sizes[size]} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Tarjeta blanca. No lleva relleno: cada uso pone el suyo, y las filas llegan de borde a borde. */
export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-card bg-white shadow-soft ${className}`}>{children}</div>
}

export function SectionTitle({ children, action, tone = 'text-ink' }: { children: ReactNode; action?: ReactNode; tone?: string }) {
  return (
    <div className="mt-5 mb-1.5 flex min-h-8 items-center justify-between px-1">
      <h2 className={`text-[17px] leading-6 font-semibold tracking-tight ${tone}`}>{children}</h2>
      {action}
    </div>
  )
}

/** Enlace pequeño a la derecha del título de una sección. */
export function MoreLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="tap flex items-center gap-0.5 py-1.5 text-[14px] font-semibold text-sage">
      {children}
      <ChevronRight size={16} strokeWidth={2.2} />
    </Link>
  )
}

export function EmptyState({ kind, title, text }: { kind: Kind; title: string; text: string }) {
  return (
    <Card className="flex items-center gap-3.5 p-4">
      <KindTile kind={kind} size={44} />
      <div className="min-w-0">
        <p className="text-[16px] font-medium">{title}</p>
        <p className="text-[14px] leading-snug text-muted">{text}</p>
      </div>
    </Card>
  )
}

/** Hueco con borde discontinuo para añadir algo justo ahí. */
export function DashedButton({ onClick, children, className = '' }: { onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-card border-[1.5px] border-dashed border-dash px-4 text-[15px] font-semibold text-muted active:bg-track/50 ${className}`}
    >
      <Plus size={18} strokeWidth={2.2} />
      {children}
    </button>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block px-1 text-[14px] font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block px-1 text-[13px] leading-snug text-muted">{hint}</span>}
    </label>
  )
}

/** Etiqueta de cada apartado de un formulario, con su icono. */
export function FormLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="mt-6 mb-2.5 flex items-center gap-2 px-1 text-[15px] leading-5 font-semibold">
      <span className="text-sage">{icon}</span>
      {children}
    </p>
  )
}

const inputBase = 'w-full rounded-[1.125rem] border border-transparent bg-white shadow-soft placeholder:text-muted focus:border-sage-300'

export const inputClass = `${inputBase} h-13 px-4 text-[16px]`

/** El campo principal de una hoja: lo que se está creando. */
export const titleInputClass = `${inputBase} h-15 px-4.5 text-[18px] font-semibold tracking-tight placeholder:font-medium`

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block size-5 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      aria-label="Cargando"
    />
  )
}

/** Espera centrada mientras llegan los datos de una pantalla. */
export function Loading() {
  return (
    <div className="mt-16 flex justify-center text-sage">
      <Spinner />
    </div>
  )
}

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-5 text-sage">
        <Logo size={84} />
        <Spinner />
      </div>
    </div>
  )
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="shrink-0 rounded-full bg-sage-100 px-2.5 text-[12px] leading-5 font-semibold text-sage">{children}</span>
}

/** Barra de avance. */
export function Progress({ value, total, label }: { value: number; total: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="h-2 overflow-hidden rounded-full bg-track">
      <div className="h-full rounded-full bg-sage transition-[width]" style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  )
}
