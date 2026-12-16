import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

interface ToastAction {
  label: string
  onClick: () => void
}

type Show = (msg: string, action?: ToastAction) => void

const ToastContext = createContext<Show>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ msg: string; action?: ToastAction; n: number } | null>(null)
  const counter = useRef(0)
  const show = useCallback<Show>((msg, action) => {
    const n = ++counter.current
    setToast({ msg, action, n })
    window.setTimeout(() => setToast((cur) => (cur?.n === n ? null : cur)), action ? 4500 : 2600)
  }, [])
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-4 pt-safe" role="status">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2.5 pr-2.5 pl-4 text-[14px] text-white shadow-float">
            <span className={toast.action ? '' : 'pr-1.5'}>{toast.msg}</span>
            {toast.action && (
              <button
                className="rounded-full bg-white/15 px-3 py-1 text-[13px] font-medium active:bg-white/25"
                onClick={() => {
                  toast.action!.onClick()
                  setToast(null)
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
