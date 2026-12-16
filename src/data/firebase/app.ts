import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  connectFirestoreEmulator,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  Timestamp,
  type DocumentData,
  type Firestore,
  type Query,
} from 'firebase/firestore'

export function firebaseConfigFromEnv() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: authDomainFor(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }
}

/**
 * Safari en iPhone (y otros navegadores con almacenamiento particionado) rompen el login con
 * Google si la página de login de Firebase vive en otro dominio que la app: sale el error
 * "missing initial state". Firebase Hosting sirve esa página (/__/auth/...) en cualquier dominio
 * del sitio, así que si la app se abre desde Hosting usamos ese mismo dominio y el login queda
 * en el mismo sitio que la app.
 */
export function authDomainFor(configured: string | undefined, host = typeof location === 'undefined' ? '' : location.host) {
  const hostname = host.split(':')[0]
  if (hostname.endsWith('.web.app') || hostname.endsWith('.firebaseapp.com')) return host
  return configured
}

let app: FirebaseApp | null = null

export function getFirebaseApp(): FirebaseApp {
  app ??= initializeApp(firebaseConfigFromEnv())
  return app
}

/** Con VITE_FIREBASE_EMULATORS=true la app usa los emuladores locales (npm run emulators). */
export const useEmulators = import.meta.env.VITE_FIREBASE_EMULATORS === 'true'

let db: Firestore | null = null

/** Firestore compartido, con caché persistente: la app abre sin conexión con lo último que tenía. */
export function getDb(): Firestore {
  if (!db) {
    db = initializeFirestore(getFirebaseApp(), {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
    if (useEmulators) connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  return db
}

export const toDate = (v: unknown): Date => (v instanceof Timestamp ? v.toDate() : new Date())
export const toDateOrNull = (v: unknown): Date | null => (v instanceof Timestamp ? v.toDate() : null)

/**
 * Escucha varias consultas a la vez y entrega la unión.
 * Se usa para "lo del hogar" + "lo personal mío": las reglas no dejan pedirlo en una sola consulta.
 */
export function watchMerged<T extends { id: string }>(
  queries: Query[],
  map: (id: string, d: DocumentData) => T,
  cb: (items: T[]) => void,
): () => void {
  const parts: (T[] | undefined)[] = queries.map(() => undefined)
  const emit = () => {
    if (parts.some((p) => p === undefined)) return
    cb(parts.flat() as T[])
  }
  const offs = queries.map((q, i) =>
    onSnapshot(
      q,
      (snap) => {
        parts[i] = snap.docs.map((d) => map(d.id, d.data()))
        emit()
      },
      () => {
        parts[i] = []
        emit()
      },
    ),
  )
  return () => offs.forEach((off) => off())
}

/**
 * Escritura sin esperar al servidor: Firestore la aplica en local al momento y la sube al haber conexión.
 * Si el servidor la rechaza, la deshace solo; aquí solo lo dejamos en la consola.
 */
export function inBackground(p: Promise<unknown>) {
  p.catch((e) => console.error('HomeSync: no se pudo guardar el cambio', e))
}
