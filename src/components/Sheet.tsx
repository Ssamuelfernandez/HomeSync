import { useEffect, type ReactNode } from 'react'

/** Hoja inferior para menús y confirmaciones. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Cerrar" className="absolute inset-0 bg-ink/25" onClick={onClose} />
      <div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[2rem] bg-ivory px-5 pt-3 pb-safe shadow-float">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-sand" />
        {title && <h3 className="mb-3 px-1 text-[17px] font-semibold">{title}</h3>}
        <div className="pb-3">{children}</div>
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
      className={`flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-left text-[15px] font-medium shadow-soft disabled:opacity-50 [&:not(:last-child)]:mb-2 ${
        danger ? 'text-danger' : 'text-ink'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0">
        {children}
        {hint && <span className="block text-[12px] font-normal text-muted">{hint}</span>}
      </span>
    </button>
  )
}
