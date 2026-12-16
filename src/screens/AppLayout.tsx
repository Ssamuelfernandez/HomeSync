import { CloudOff } from 'lucide-react'
import { Outlet } from 'react-router'
import { BottomNav } from '../components/BottomNav'
import { useOnline } from '../state/app'
import { GoogleCalendarProvider } from '../state/google'

export function AppLayout() {
  const online = useOnline()
  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {!online && (
        <div className="sticky top-0 z-40 flex items-center justify-center gap-2 bg-sand-100 py-1.5 pt-safe text-[12px] text-muted">
          <CloudOff size={14} />
          Sin conexión. Ves lo último que se guardó.
        </div>
      )}
      <GoogleCalendarProvider>
        <Outlet />
      </GoogleCalendarProvider>
      <BottomNav />
    </div>
  )
}

/** Contenedor de cada pantalla con hueco para la barra inferior. */
export function Screen({ children }: { children: React.ReactNode }) {
  return <main className="px-5 pt-safe pb-40">{children}</main>
}
