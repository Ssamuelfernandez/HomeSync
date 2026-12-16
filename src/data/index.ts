import type { DataBackend } from './ports'

const hasFirebaseConfig = Boolean(import.meta.env.VITE_FIREBASE_API_KEY)
export const isDemo = import.meta.env.VITE_DEMO === 'true' || !hasFirebaseConfig

/** Carga el backend adecuado. Firebase solo se descarga si se usa. */
export async function loadBackend(): Promise<DataBackend> {
  if (isDemo) {
    const demo = await import('./demo/store')
    return {
      kind: 'demo',
      auth: new demo.DemoAuthService(),
      households: new demo.DemoHouseholdRepository(),
      lists: new demo.DemoListRepository(),
      tasks: new demo.DemoTaskRepository(),
      events: new demo.DemoEventRepository(),
      meals: new demo.DemoMealRepository(),
      notes: new demo.DemoNoteRepository(),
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
  ] = await Promise.all([
    import('./firebase/auth'),
    import('./firebase/households'),
    import('./firebase/lists'),
    import('./firebase/tasks'),
    import('./firebase/events'),
    import('./firebase/meals'),
    import('./firebase/notes'),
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
  }
}

export type { DataBackend } from './ports'
