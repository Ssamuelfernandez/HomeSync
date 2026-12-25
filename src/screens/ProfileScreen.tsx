import { Check } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { BackHeader } from '../components/Headers'
import { useToast } from '../components/Toast'
import { Button, Field, inputClass, Spinner } from '../components/ui'
import type { Avatar as AvatarT } from '../data/types'
import { initialsOf, MEMBER_COLORS } from '../logic/members'
import { useActiveHousehold, useBackend, useUser } from '../state/app'
import { useGoBack } from '../state/goBack'
import { Screen } from './AppLayout'

const EMOJIS = ['🌿', '🐱', '🐶', '🌻', '☕', '🎧', '🍋', '🦊', '🌙', '🚲', '📚', '🍕']

export function ProfileScreen() {
  const { households } = useBackend()
  const user = useUser()
  const { household, me } = useActiveHousehold()
  const goBack = useGoBack('/hogar')
  const toast = useToast()
  const [displayName, setDisplayName] = useState(me.displayName)
  const [avatar, setAvatar] = useState<AvatarT>(me.avatar)
  const [color, setColor] = useState(me.color)
  const [note, setNote] = useState(me.note)
  const [busy, setBusy] = useState(false)

  // Mientras no cambie el nombre se conservan sus iniciales (las de su nombre completo de Google).
  const initialsAvatar: AvatarT = me.avatar.kind === 'initials' && displayName === me.displayName ? me.avatar : { kind: 'initials', value: initialsOf(displayName) }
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
      goBack()
    } catch {
      toast('No se pudo guardar')
      setBusy(false)
    }
  }

  const optionClass = (active: boolean) => `shrink-0 rounded-full border-[2.5px] p-[3px] ${active ? 'border-sage' : 'border-transparent'}`
  const label = (text: string) => <span className="mb-1.5 block px-1 text-[14px] font-semibold">{text}</span>

  return (
    <Screen>
      <BackHeader fallback="/hogar" title="Mi perfil" detail={`${me.role === 'admin' ? 'Admin' : 'Miembro'} de ${household.name}`} />

      <div className="my-6 flex flex-col items-center gap-3">
        <Avatar member={preview} size={96} />
        <p className="text-[20px] font-semibold tracking-tight">{displayName || ' '}</p>
      </div>

      <div className="space-y-5">
        <Field label="Nombre visible">
          <input className={inputClass} value={displayName} maxLength={40} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>

        <div>
          {label('Avatar')}
          <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-4">
            {user.photoURL && (
              <button aria-label="Foto de Google" aria-pressed={avatar.kind === 'photo'} className={optionClass(avatar.kind === 'photo')} onClick={() => setAvatar({ kind: 'photo', value: user.photoURL! })}>
                <Avatar member={{ displayName, color, avatar: { kind: 'photo', value: user.photoURL } }} size={48} />
              </button>
            )}
            <button aria-label="Iniciales" aria-pressed={avatar.kind === 'initials'} className={optionClass(avatar.kind === 'initials')} onClick={() => setAvatar(initialsAvatar)}>
              <Avatar member={{ displayName, color, avatar: initialsAvatar }} size={48} />
            </button>
            {EMOJIS.map((e) => {
              const active = avatar.kind === 'emoji' && avatar.value === e
              return (
                <button key={e} aria-label={`Emoji ${e}`} aria-pressed={active} className={optionClass(active)} onClick={() => setAvatar({ kind: 'emoji', value: e })}>
                  <Avatar member={{ displayName, color, avatar: { kind: 'emoji', value: e } }} size={48} />
                </button>
              )
            })}
          </div>
        </div>

        <div>
          {label('Tu color')}
          <div className="grid grid-cols-8 justify-items-center">
            {MEMBER_COLORS.map((c) => (
              <button key={c} aria-label={`Color ${c}`} aria-pressed={c === color} onClick={() => setColor(c)} className={optionClass(c === color)}>
                <span className="grid size-[30px] place-items-center rounded-full" style={{ backgroundColor: c }}>
                  {c === color && <Check size={16} strokeWidth={2.6} className="text-ink/80" />}
                </span>
              </button>
            ))}
          </div>
        </div>

        <Field label="Un dato útil para casa" hint="Opcional. Por ejemplo: alérgico al gluten, llego tarde los martes…">
          <input className={inputClass} value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="Algo que convenga saber" />
        </Field>
      </div>

      <Button className="mt-6 w-full" onClick={save} disabled={busy || !displayName.trim()}>
        {busy && <Spinner />}
        Guardar perfil
      </Button>
    </Screen>
  )
}
