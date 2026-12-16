import type { DataBackend } from './ports'

const hasFirebaseConfig = Boolean(import.meta.env.VITE_FIREBASE_API_KEY)
export const isDemo = import.meta.env.VITE_DEMO === 'true' || !hasFirebaseConfig
/** Google Calendar es opcional: hay que activarlo en el .env (y la API en Google Cloud). En demo siempre se ve. */
const googleCalendarEnabled = import.meta.env.VITE_GOOGLE_CALENDAR === 'true'

/** Carga el backend adecuado. Firebase solo se descarga si se usa. */
export async function loadBackend(): Promise<DataBackend> {
  if (isDemo) {
    const [demo, demoGoogle] = await Promise.all([import('./demo/store'), import('./demo/google')])
    return {
      kind: 'demo',
      auth: new demo.DemoAuthService(),
      households: new demo.DemoHouseholdRepository(),
      lists: new demo.DemoListRepository(),
      tasks: new demo.DemoTaskRepository(),
      events: new demo.DemoEventRepository(),
      meals: new demo.DemoMealRepository(),
      notes: new demo.DemoNoteRepository(),
      google: new demoGoogle.DemoGoogleCalendarService(),
    }
  }
  const [
    { FirebaseAuthService },
    { FirestoreHouseholdRepository },
    { FirestoreListRepository },
    { FirestoreTaskRepository },
    { FirestoreEventRepository },
    { FirestoreMealRepository },
    { FirestoreNoteRepository },
    google,
  ] = await Promise.all([
    import('./firebase/auth'),
    import('./firebase/households'),
    import('./firebase/lists'),
    import('./firebase/tasks'),
    import('./firebase/events'),
    import('./firebase/meals'),
    import('./firebase/notes'),
    googleCalendarEnabled ? import('./firebase/google') : null,
  ])
  return {
    kind: 'firebase',
    auth: new FirebaseAuthService(),
    households: new FirestoreHouseholdRepository(),
    lists: new FirestoreListRepository(),
    tasks: new FirestoreTaskRepository(),
    events: new FirestoreEventRepository(),
    meals: new FirestoreMealRepository(),
    notes: new FirestoreNoteRepository(),
    google: google ? new google.FirebaseGoogleCalendarService() : null,
  }
}

export type { DataBackend } from './ports'
