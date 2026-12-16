import { initializeApp, type FirebaseApp } from 'firebase/app'

export function firebaseConfigFromEnv() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }
}

let app: FirebaseApp | null = null

export function getFirebaseApp(): FirebaseApp {
  app ??= initializeApp(firebaseConfigFromEnv())
  return app
}

/** Con VITE_FIREBASE_EMULATORS=true la app usa los emuladores locales (npm run emulators). */
export const useEmulators = import.meta.env.VITE_FIREBASE_EMULATORS === 'true'
