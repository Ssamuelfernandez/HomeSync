import { useState } from 'react'
import { isDemo } from '../data'
import { KindTile } from '../components/KindTile'
import type { Kind } from '../components/kinds'
import { Logo } from '../components/Logo'
import { Button, Spinner } from '../components/ui'
import { useBackend } from '../state/app'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

const KINDS: Kind[] = ['task', 'plan', 'meal', 'shop', 'note']

/** Demo pública (GitHub Pages): no hay login real, se entra a un hogar de ejemplo. */
const publicDemo = isDemo && import.meta.env.VITE_DEMO_SEED === 'true'

/** Pantalla de entrada. Con `invited` cambia el texto si vienes de un enlace de invitación. */
export function Welcome({ invited }: { invited?: boolean }) {
  const { auth } = useBackend()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const signIn = async () => {
    setBusy(true)
    setError(null)
    try {
      await auth.signInWithGoogle()
    } catch {
      setError('No se pudo entrar con Google. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-safe pb-safe">
      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <Logo size={124} />
        <h1 className="mt-7 text-[34px] leading-[42px] font-bold tracking-tight">{invited ? 'Te han invitado a un hogar' : 'HomeSync'}</h1>
        <p className="mt-3 max-w-72 text-[17px] leading-[25px] text-muted">
          {invited ? 'Entra con tu cuenta de Google para unirte.' : 'Tareas, agenda, menú, compra y notas de casa, con quien vives o solo para ti.'}
        </p>
        {!invited && (
          <div className="mt-6 flex gap-2.5" aria-hidden="true">
            {KINDS.map((k) => (
              <KindTile key={k} kind={k} size={46} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 pb-4">
        {error && <p className="text-center text-[14px] text-danger">{error}</p>}
        <Button variant="secondary" onClick={signIn} disabled={busy} className="min-h-14">
          {busy ? <Spinner /> : publicDemo ? null : <GoogleIcon />}
          {publicDemo ? 'Probar la demo' : 'Entrar con Google'}
        </Button>
        {publicDemo ? (
          <p className="text-center text-[13px] leading-snug text-muted">
            Demo con un hogar de ejemplo, sin registro. Lo que cambies se guarda solo en este navegador.
          </p>
        ) : isDemo && (
          <p className="text-center text-[13px] leading-snug text-muted">
            Modo demo: sin Firebase configurado, los datos se guardan solo en este navegador.
          </p>
        )}
      </div>
    </main>
  )
}
