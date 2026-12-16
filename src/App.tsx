import { createBrowserRouter, Outlet, RouterProvider } from 'react-router'
import { ToastProvider } from './components/Toast'
import { Splash } from './components/ui'
import { useHousehold, useSession } from './state/app'
import { AppLayout } from './screens/AppLayout'
import { ComingSoon } from './screens/ComingSoon'
import { HouseholdScreen } from './screens/HouseholdScreen'
import { InviteScreen } from './screens/InviteScreen'
import { Onboarding } from './screens/Onboarding'
import { ProfileScreen } from './screens/ProfileScreen'
import { Today } from './screens/Today'
import { Welcome } from './screens/Welcome'

/** Decide qué ver según haya sesión y hogar. */
function Gate() {
  const user = useSession()
  const { householdId } = useHousehold()
  if (user === undefined) return <Splash />
  if (user === null) return <Welcome />
  if (householdId === undefined) return <Splash />
  if (householdId === null) return <Onboarding />
  return <Outlet />
}

const router = createBrowserRouter([
  { path: '/invitacion/:householdId/:inviteId', element: <InviteScreen /> },
  {
    element: <Gate />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Today /> },
          { path: 'hogar', element: <HouseholdScreen /> },
          { path: 'hogar/perfil', element: <ProfileScreen /> },
          { path: 'tareas', element: <ComingSoon title="Tareas" text="Tareas con o sin responsable, repetición y rotación opcionales." /> },
          { path: 'calendario', element: <ComingSoon title="Calendario" text="El calendario compartido, sincronizado con Google Calendar." /> },
          { path: 'listas', element: <ComingSoon title="Listas" text="Listas de la compra por tienda, compartidas al instante." /> },
          { path: '*', element: <ComingSoon title="Ups" text="Esta página no existe." /> },
        ],
      },
    ],
  },
])

export function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  )
}
