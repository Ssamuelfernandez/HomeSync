import { createBrowserRouter, Outlet, RouterProvider } from 'react-router'
import { ToastProvider } from './components/Toast'
import { Splash } from './components/ui'
import { useHousehold, useSession } from './state/app'
import { AppLayout } from './screens/AppLayout'
import { CalendarScreen } from './screens/CalendarScreen'
import { ComingSoon } from './screens/ComingSoon'
import { HouseholdScreen } from './screens/HouseholdScreen'
import { InviteScreen } from './screens/InviteScreen'
import { ListDetail } from './screens/ListDetail'
import { ListsScreen } from './screens/ListsScreen'
import { MenuScreen } from './screens/MenuScreen'
import { NotesScreen } from './screens/NotesScreen'
import { Onboarding } from './screens/Onboarding'
import { ProfileScreen } from './screens/ProfileScreen'
import { TasksScreen } from './screens/TasksScreen'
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
          { path: 'tareas', element: <TasksScreen /> },
          { path: 'calendario', element: <CalendarScreen /> },
          { path: 'calendario/menu', element: <MenuScreen /> },
          { path: 'listas', element: <ListsScreen /> },
          { path: 'listas/notas', element: <NotesScreen /> },
          { path: 'listas/:listId', element: <ListDetail /> },
          { path: '*', element: <ComingSoon title="Ups" text="Esta página no existe." /> },
        ],
      },
    ],
  },
], {
  // En la demo de GitHub Pages la app vive en una subruta (/<repositorio>/).
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})

export function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  )
}
