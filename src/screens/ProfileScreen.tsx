import { Check, ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar } from '../components/Avatar'
import { useToast } from '../components/Toast'
import { Button, Card, Field, inputClass, Spinner } from '../components/ui'
import type { Avatar as AvatarT } from '../data/types'
import { initialsOf, MEMBER_COLORS } from '../logic/members'
import { useActiveHousehold, useBackend, useUser } from '../state/app'
import { Screen } from './AppLayout'

const EMOJIS = ['🌿', '🐱', '🐶', '🌻', '☕', '🎧', '🍋', '🦊', '🌙', '🚲', '📚', '🍕']

export function ProfileScreen() {
  const { households } = useBackend()
  const user = useUser()
  const { household, me } = useActiveHousehold()
  const navigate = useNavigate()
  const toast = useToast()
  const [displayName, setDisplayName] = useState(me.displayName)
  const [avatar, setAvatar] = useState<AvatarT>(me.avatar)
  const [color, setColor] = useState(me.color)
  const [note, setNote] = useState(me.note)
  const [busy, setBusy] = useState(false)

  const initialsAvatar: AvatarT = { kind: 'initials', value: initialsOf(displayName) }
  const preview = { displayName, avatar: avatar.kind === 'initials' ? initialsAvatar : avatar, color }

  const save = async () => {
    setBusy(true)
    try {
      await households.updateProfile(household.id, me.uid, {
        displayName: displayName.trim(),
        avatar: preview.avatar,
        color,
        note: note.trim(),
      })
      toast('Perfil guardado')
      navigate(-1)
    } catch {
      toast('No se pudo guardar')
      setBusy(false)
    }
  }

  const optionCls = (active: boolean) =>
    `grid size-12 shrink-0 place-items-center rounded-full transition ${active ? 'ring-2 ring-ink ring-offset-2 ring-offset-white' : ''}`

  return (
    <Screen>
      <header className="flex items-center gap-2 pt-4">
        <button aria-label="Volver" onClick={() => navigate(-1)} className="-ml-2 grid size-10 place-items-center rounded-full active:bg-white">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-[22px] font-semibold tracking-tight">Mi perfil</h1>
      </header>

      <div className="my-6 flex flex-col items-center">
        <Avatar member={preview} size={96} />
        <p className="mt-3 text-[17px] font-semibold">{displayName || ' '}</p>
        <p className="text-[13px] text-muted">{me.role === 'admin' ? 'Admin' : 'Miembro'} · {household.name}</p>
      </div>

      <Card className="space-y-5 p-5">
        <Field label="Nombre visible">
          <input className={inputClass} value={displayName} maxLength={40} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>

        <div>
          <span className="mb-2 block px-1 text-[13px] font-medium text-muted">Avatar</span>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
            {user.photoURL && (
              <button aria-label="Foto de Google" className={optionCls(avatar.kind === 'photo')} onClick={() => setAvatar({ kind: 'photo', value: user.photoURL! })}>
                <Avatar member={{ displayName, color, avatar: { kind: 'photo', value: user.photoURL } }} size={48} />
              </button>
            )}
            <button aria-label="Iniciales" className={optionCls(avatar.kind === 'initials')} onClick={() => setAvatar(initialsAvatar)}>
              <Avatar member={{ displayName, color, avatar: initialsAvatar }} size={48} />
            </button>
            {EMOJIS.map((e) => (
              <button key={e} aria-label={`Emoji ${e}`} className={optionCls(avatar.kind === 'emoji' && avatar.value === e)} onClick={() => setAvatar({ kind: 'emoji', value: e })}>
                <Avatar member={{ displayName, color, avatar: { kind: 'emoji', value: e } }} size={48} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-2 block px-1 text-[13px] font-medium text-muted">Tu color</span>
          <div className="flex flex-wrap gap-2.5 px-1">
            {MEMBER_COLORS.map((c) => (
              <button
                key={c}
                aria-label={`Color ${c}`}
                aria-pressed={c === color}
                onClick={() => setColor(c)}
                className={`grid size-9 place-items-center rounded-full ${c === color ? 'ring-2 ring-ink ring-offset-2 ring-offset-white' : ''}`}
                style={{ backgroundColor: c }}
              >
                {c === color && <Check size={16} className="text-ink/70" />}
              </button>
            ))}
          </div>
        </div>

        <Field label="Un dato útil para casa" hint="Opcional. Por ejemplo: alérgico al gluten, llego tarde los martes…">
          <input className={inputClass} value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="Escribe algo que convenga saber" />
        </Field>
      </Card>

      <Button className="mt-5 w-full" onClick={save} disabled={busy || !displayName.trim()}>
        {busy && <Spinner />}
        Guardar
      </Button>
    </Screen>
  )
}
