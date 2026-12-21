/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
  readonly VITE_DEMO?: string
  readonly VITE_FIREBASE_EMULATORS?: string
  readonly VITE_GOOGLE_CALENDAR?: string
  /** Solo en la demo pública: arranca con un hogar de ejemplo. */
  readonly VITE_DEMO_SEED?: string
}
