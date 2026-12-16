import type { DataBackend } from './ports'

const hasFirebaseConfig = Boolean(import.meta.env.VITE_FIREBASE_API_KEY)
export const isDemo = import.meta.env.VITE_DEMO === 'true' || !hasFirebaseConfig

/** Carga el backend adecuado. Firebase solo se descarga si se usa. */
export async function loadBackend(): Promise<DataBackend> {
  if (isDemo) {
    const { DemoAuthService, DemoHouseholdRepository } = await import('./demo/store')
    return { kind: 'demo', auth: new DemoAuthService(), households: new DemoHouseholdRepository() }
  }
  const [{ FirebaseAuthService }, { FirestoreHouseholdRepository }] = await Promise.all([
    import('./firebase/auth'),
    import('./firebase/households'),
  ])
  return { kind: 'firebase', auth: new FirebaseAuthService(), households: new FirestoreHouseholdRepository() }
}

export type { DataBackend } from './ports'
