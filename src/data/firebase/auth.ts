import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
} from 'firebase/auth'
import type { AuthService } from '../ports'
import { getFirebaseApp, useEmulators } from './app'

export class FirebaseAuthService implements AuthService {
  private auth: Auth

  constructor() {
    this.auth = getAuth(getFirebaseApp())
    this.auth.languageCode = 'es'
    if (useEmulators) {
      connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true })
      // Solo con emuladores: permite a los tests automáticos entrar sin la ventana de Google.
      ;(window as unknown as Record<string, unknown>).__emulatorSignIn = (name: string, email: string) =>
        signInWithCredential(
          this.auth,
          GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, name, email_verified: true })),
        )
    }
  }

  onUserChanged(cb: Parameters<AuthService['onUserChanged']>[0]) {
    return onAuthStateChanged(this.auth, (u) =>
      cb(
        u
          ? {
              uid: u.uid,
              displayName: u.displayName ?? u.email?.split('@')[0] ?? 'Yo',
              email: u.email ?? '',
              photoURL: u.photoURL,
            }
          : null,
      ),
    )
  }

  async signInWithGoogle() {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    try {
      await signInWithPopup(this.auth, provider)
    } catch (err) {
      const code = (err as { code?: string }).code
      // Algunos navegadores móviles y PWAs instaladas bloquean las ventanas emergentes.
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(this.auth, provider)
        return
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return
      throw err
    }
  }

  signOut() {
    return signOut(this.auth)
  }
}
