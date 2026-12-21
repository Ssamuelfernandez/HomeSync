import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white active:bg-black disabled:bg-ink/40',
  secondary: 'bg-white text-ink shadow-soft active:bg-sand-100 disabled:text-muted',
  ghost: 'bg-transparent text-ink active:bg-sand-100 disabled:text-muted',
  danger: 'bg-white text-danger shadow-soft active:bg-sand-100',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-card bg-white p-4 shadow-soft ${className}`}>{children}</div>
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 mt-6 flex items-baseline justify-between px-1">
      <h2 className="text-[17px] font-semibold tracking-tight">{children}</h2>
      {action}
    </div>
  )
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <Card className="flex items-center gap-4">
      <div className="grid size-11 shrink-0 place-items-center rounded-full bg-ivory text-sage">{icon}</div>
      <div className="min-w-0">
        <p className="text-[15px] font-medium">{title}</p>
        <p className="text-[13px] text-muted">{text}</p>
      </div>
    </Card>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block px-1 text-[13px] font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block px-1 text-[12px] text-muted">{hint}</span>}
    </label>
  )
}

export const inputClass =
  'h-12 w-full rounded-2xl border border-line bg-white px-4 text-[15px] placeholder:text-muted/70 focus:border-sage-300'

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block size-5 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      aria-label="Cargando"
    />
  )
}

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-4 text-sage">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-16 rounded-2xl" />
        <Spinner />
      </div>
    </div>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'sage' | 'ink' }) {
  const tones = {
    neutral: 'bg-ivory text-muted',
    sage: 'bg-sage-100 text-sage',
    ink: 'bg-ink text-white',
  }
  return <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${tones[tone]}`}>{children}</span>
}
