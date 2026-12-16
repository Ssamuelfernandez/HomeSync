import { Plus } from 'lucide-react'

export function Fab({ onClick, label = 'Añadir' }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="fixed right-5 z-30 grid size-14 place-items-center rounded-full bg-sage text-white shadow-float active:bg-sage/90"
      style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 0.75rem) + 76px)' }}
    >
      <Plus size={26} strokeWidth={2} />
    </button>
  )
}
