import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Button, Card, Spinner, Splash } from '../components/ui'
import type { Invite } from '../data/types'
import { inviteStatus, inviteStatusMessage } from '../logic/invites'
import { useBackend, useHousehold, useSession } from '../state/app'
import { Welcome } from './Welcome'

export function InviteScreen() {
  const { householdId: hid = '', inviteId = '' } = useParams()
  const { households } = useBackend()
  const user = useSession()
  const current = useHousehold()
  const navigate = useNavigate()
  const [invite, setInvite] = useState<Invite | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // La invitación solo se puede leer con sesión iniciada.
  useEffect(() => {
    if (!user) return
    let alive = true
    households.getInvite(hid, inviteId).then((i) => alive && setInvite(i))
    return () => {
      alive = false
    }
  }, [households, user, hid, inviteId])

  if (user === undefined) return <Splash />
  if (user === null) return <Welcome invited />
  if (current.householdId === undefined || invite === undefined) return <Splash />
  if (current.householdId === hid) return <Navigate to="/" replace />

  const status = inviteStatus(invite)

  const join = async () => {
    if (!invite) return
    setBusy(true)
    setError(null)
    try {
      await households.joinWithInvite(user, invite)
      navigate('/', { replace: true })
    } catch {
      setError('No se pudo completar. Puede que el enlace haya caducado justo ahora.')
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 pt-safe pb-safe">
      <Card className="p-6">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="mb-5 size-14 rounded-2xl" />
        {status === 'valid' && invite ? (
          <>
            <p className="text-[15px] text-muted">Te han invitado a</p>
            <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight">{invite.householdName}</h1>
            {current.household ? (
              <p className="mt-4 text-[15px] text-muted">
                Ya estás en <strong className="text-ink">{current.household.name}</strong>. Por ahora solo se puede estar en un
                hogar: sal de él desde la sección Hogar para unirte a este.
              </p>
            ) : (
              <Button className="mt-6 w-full" onClick={join} disabled={busy}>
                {busy && <Spinner />}
                Unirme
              </Button>
            )}
          </>
        ) : (
          <>
            <h1 className="text-[22px] font-semibold tracking-tight">Enlace no válido</h1>
            <p className="mt-2 text-[15px] text-muted">{inviteStatusMessage(status)}</p>
          </>
        )}
        {error && <p className="mt-4 text-[14px] text-danger">{error}</p>}
      </Card>
      <Button variant="ghost" className="mt-4" onClick={() => navigate('/', { replace: true })}>
        Volver
      </Button>
    </main>
  )
}
