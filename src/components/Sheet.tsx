import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

/** Hoja inferior para formularios, menús y confirmaciones. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Cerrar" tabIndex={-1} className="absolute inset-0 bg-ink/42" onClick={onClose} />
      <div className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[1.875rem] bg-ivory px-5 pt-5 pb-safe shadow-float">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="min-w-0 px-1 text-[20px] leading-7 font-bold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-11 shrink-0 place-items-center rounded-full bg-track active:bg-dash">
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
        <div className="pb-2">{children}</div>
      </div>
    </div>
  )
}

export function SheetAction({
  icon,
  children,
  onClick,
  danger,
  disabled,
  hint,
}: {
  icon: ReactNode
  children: ReactNode
  onClick: () => void
  danger?: boolean
  disabled?: boolean
  hint?: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-15 w-full items-center gap-3 rounded-[1.25rem] bg-white px-4 py-2.5 text-left text-[16px] font-medium shadow-soft disabled:opacity-50 [&:not(:last-child)]:mb-2 ${
        danger ? 'text-danger' : 'text-ink'
      }`}
    >
      <span className={`shrink-0 ${danger ? '' : 'text-sage'}`}>{icon}</span>
      <span className="min-w-0">
        {children}
        {hint && <span className="block text-[13px] leading-snug font-normal text-muted">{hint}</span>}
      </span>
    </button>
  )
}
