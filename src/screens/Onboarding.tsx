import { ArrowRight, Home, Link2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, Field, inputClass, Spinner } from '../components/ui'
import { parseInviteInput } from '../logic/invites'
import { useBackend, useUser } from '../state/app'

export function Onboarding() {
  const { auth, households } = useBackend()
  const user = useUser()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'create' | 'join'>('create')
  const [name, setName] = useState('')
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async () => {
    if (!name.trim()) return
    setBusy(true)
    setError(null)
    try {
      await households.createHousehold(user, name)
      navigate('/', { replace: true })
    } catch {
      setError('No se pudo crear el hogar. Revisa la conexión e inténtalo de nuevo.')
      setBusy(false)
    }
  }

  const join = () => {
    const ref = parseInviteInput(link)
    if (!ref) {
      setError('Ese enlace no parece una invitación de HomeSync.')
      return
    }
    navigate(`/invitacion/${ref.householdId}/${ref.inviteId}`)
  }

  const firstName = user.displayName.split(' ')[0]

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-safe pb-safe">
      <header className="pt-6 pb-8">
        <p className="text-[15px] text-muted">Hola, {firstName}</p>
        <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight">Empecemos por tu hogar</h1>
      </header>

      <div className="mb-5 flex rounded-full bg-white p-1 shadow-soft">
        {(
          [
            ['create', 'Crear hogar', Home],
            ['join', 'Tengo un enlace', Link2],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            onClick={() => {
              setMode(value)
              setError(null)
            }}
            className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-[14px] font-medium ${
              mode === value ? 'bg-ink text-white' : 'text-muted'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {mode === 'create' ? (
        <Card className="space-y-4 p-5">
          <Field label="Nombre del hogar" hint="Por ejemplo: Casa, Piso de Lavapiés o La familia. Podrás cambiarlo.">
            <input
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              placeholder="Casa"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && create()}
            />
          </Field>
          <Button className="w-full" onClick={create} disabled={busy || !name.trim()}>
            {busy ? <Spinner /> : <ArrowRight size={18} />}
            Crear hogar
          </Button>
        </Card>
      ) : (
        <Card className="space-y-4 p-5">
          <Field label="Enlace de invitación" hint="Pídeselo a alguien del hogar. Normalmente basta con abrirlo.">
            <input
              className={inputClass}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://…/invitacion/…"
              inputMode="url"
              onKeyDown={(e) => e.key === 'Enter' && join()}
            />
          </Field>
          <Button className="w-full" onClick={join} disabled={!link.trim()}>
            <ArrowRight size={18} />
            Continuar
          </Button>
        </Card>
      )}

      {error && <p className="mt-4 px-1 text-[14px] text-danger">{error}</p>}

      <div className="mt-auto pt-8 text-center">
        <button className="text-[14px] text-muted underline-offset-4 hover:underline" onClick={() => auth.signOut()}>
          Entrar con otra cuenta
        </button>
      </div>
    </main>
  )
}
