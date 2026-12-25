import { CloudOff } from 'lucide-react'
import { Outlet, ScrollRestoration } from 'react-router'
import { BottomNav } from '../components/BottomNav'
import { useOnline } from '../state/app'
import { EditorsProvider } from '../state/editors'
import { GoogleCalendarProvider } from '../state/google'

export function AppLayout() {
  const online = useOnline()
  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {!online && (
        <div className="sticky top-0 z-40 flex items-center justify-center gap-2 bg-track pt-safe pb-2 text-[13px] text-soft">
          <CloudOff size={15} />
          Sin conexión. Ves lo último que se guardó.
        </div>
      )}
      <GoogleCalendarProvider>
        <EditorsProvider>
          <Outlet />
          <BottomNav />
          <ScrollRestoration />
        </EditorsProvider>
      </GoogleCalendarProvider>
    </div>
  )
}

/** Contenedor de cada pantalla, con hueco para la barra inferior. */
export function Screen({ children }: { children: React.ReactNode }) {
  return <main className="px-5 pt-safe pb-36">{children}</main>
}
