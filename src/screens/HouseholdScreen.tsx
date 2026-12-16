import { ChevronRight, Copy, Crown, Link2, LogOut, Pencil, Share2, ShieldOff, UserMinus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Avatar } from '../components/Avatar'
import { Sheet, SheetAction } from '../components/Sheet'
import { useToast } from '../components/Toast'
import { Badge, Button, Card, Field, inputClass, SectionTitle, Spinner } from '../components/ui'
import type { Invite, Member } from '../data/types'
import { inviteStatus, inviteUrl } from '../logic/invites'
import { sortMembers, wouldLeaveNoAdmin } from '../logic/members'
import { useActiveHousehold, useBackend } from '../state/app'
import { Screen } from './AppLayout'

const shortDate = (d: Date) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

async function shareOrCopy(url: string, householdName: string, toast: (m: string) => void) {
  const text = `Únete a ${householdName} en HomeSync`
  if (navigator.share) {
    try {
      await navigator.share({ title: 'HomeSync', text, url })
      return
    } catch {
      // Cancelado: no hacemos nada.
      return
    }
  }
  await navigator.clipboard.writeText(url)
  toast('Enlace copiado')
}

export function HouseholdScreen() {
  const { households, auth } = useBackend()
  const { household, members, me, isAdmin } = useActiveHousehold()
  const toast = useToast()
  const [invites, setInvites] = useState<Invite[]>([])
  const [selected, setSelected] = useState<Member | null>(null)
  const [confirmRemove, setConfirmRemove] = useState<Member | null>(null)
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState(household.name)
  const [leaving, setLeaving] = useState(false)
  const [creating, setCreating] = useState(false)
  const [fresh, setFresh] = useState<Invite | null>(null)

  useEffect(() => {
    if (!isAdmin) return
    return households.watchInvites(household.id, setInvites)
  }, [households, household.id, isAdmin])

  const activeInvites = invites.filter((i) => inviteStatus(i) === 'valid')
  const sorted = sortMembers(members, me.uid)
  const iAmLastAdmin = wouldLeaveNoAdmin(members, me.uid)

  const createInvite = async () => {
    setCreating(true)
    try {
      setFresh(await households.createInvite(household.id, me.uid))
    } catch {
      toast('No se pudo crear el enlace')
    } finally {
      setCreating(false)
    }
  }

  const copy = async (invite: Invite) => {
    await navigator.clipboard.writeText(inviteUrl(invite))
    toast('Enlace copiado')
  }

  const act = async (fn: () => Promise<void>, ok: string) => {
    try {
      await fn()
      toast(ok)
    } catch {
      toast('No se pudo hacer el cambio')
    }
  }

  return (
    <Screen>
      <header className="pt-4">
        <p className="text-[14px] text-muted">Hogar</p>
        <div className="flex items-center gap-2">
          <h1 className="truncate text-[28px] leading-tight font-semibold tracking-tight">{household.name}</h1>
          {isAdmin && (
            <button
              aria-label="Cambiar nombre del hogar"
              onClick={() => {
                setNewName(household.name)
                setRenaming(true)
              }}
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted active:bg-white"
            >
              <Pencil size={16} />
            </button>
          )}
        </div>
        <p className="text-[14px] text-muted">
          {members.length === 1 ? 'Solo tú, por ahora' : `${members.length} personas`}
        </p>
      </header>

      <SectionTitle>Quién vive aquí</SectionTitle>
      <Card className="divide-y divide-line p-0">
        {sorted.map((m) => {
          const isMe = m.uid === me.uid
          const content = (
            <>
              <Avatar member={m} size={44} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[15px] font-medium">{m.displayName}</span>
                  {isMe && <span className="text-[13px] text-muted">(tú)</span>}
                </div>
                <p className="truncate text-[13px] text-muted">{m.note || (isMe ? 'Añade un dato útil para casa' : ' ')}</p>
              </div>
              {m.role === 'admin' && <Badge tone="sage">Admin</Badge>}
              {(isMe || isAdmin) && <ChevronRight size={18} className="shrink-0 text-sand" />}
            </>
          )
          const cls = 'flex w-full items-center gap-3 px-4 py-3 text-left'
          if (isMe)
            return (
              <Link key={m.uid} to="/hogar/perfil" className={cls}>
                {content}
              </Link>
            )
          if (isAdmin)
            return (
              <button key={m.uid} className={cls} onClick={() => setSelected(m)}>
                {content}
              </button>
            )
          return (
            <div key={m.uid} className={cls}>
              {content}
            </div>
          )
        })}
      </Card>

      {isAdmin && (
        <>
          <SectionTitle>Invitar</SectionTitle>
          <Card className="space-y-3">
            <p className="text-[14px] text-muted">
              Crea un enlace y compártelo por WhatsApp o como quieras. Caduca en 7 días y puedes anularlo cuando quieras.
            </p>
            <Button className="w-full" onClick={createInvite} disabled={creating}>
              {creating ? <Spinner /> : <Link2 size={18} />}
              Crear enlace de invitación
            </Button>
            {activeInvites.length > 0 && (
              <ul className="divide-y divide-line border-t border-line pt-1">
                {activeInvites.map((i) => (
                  <li key={i.id} className="flex items-center gap-2 py-2.5">
                    <Link2 size={16} className="shrink-0 text-sage" />
                    <span className="min-w-0 flex-1 text-[14px]">
                      Enlace activo
                      <span className="block text-[12px] text-muted">Caduca el {shortDate(i.expiresAt)}</span>
                    </span>
                    <button aria-label="Copiar enlace" onClick={() => copy(i)} className="grid size-9 place-items-center rounded-full text-ink/70 active:bg-ivory">
                      <Copy size={17} />
                    </button>
                    <button
                      aria-label="Anular enlace"
                      onClick={() => act(() => households.revokeInvite(household.id, i.id), 'Enlace anulado')}
                      className="grid size-9 place-items-center rounded-full text-danger active:bg-ivory"
                    >
                      <X size={17} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}

      <SectionTitle>Cuenta</SectionTitle>
      <div className="space-y-2">
        <Button variant="danger" className="w-full justify-start" onClick={() => setLeaving(true)}>
          <UserMinus size={18} />
          Salir del hogar
        </Button>
        <Button variant="secondary" className="w-full justify-start" onClick={() => auth.signOut()}>
          <LogOut size={18} />
          Cerrar sesión
        </Button>
      </div>

      {/* Nuevo enlace */}
      <Sheet open={!!fresh} onClose={() => setFresh(null)} title="Enlace listo">
        {fresh && (
          <>
            <p className="mb-3 px-1 text-[14px] text-muted">Quien lo abra podrá unirse a {household.name} durante 7 días.</p>
            <div className="mb-3 truncate rounded-2xl bg-white px-4 py-3 text-[13px] text-muted shadow-soft">{inviteUrl(fresh)}</div>
            <SheetAction icon={<Share2 size={18} />} onClick={() => shareOrCopy(inviteUrl(fresh), household.name, toast)}>
              Compartir
            </SheetAction>
            <SheetAction icon={<Copy size={18} />} onClick={() => copy(fresh)}>
              Copiar enlace
            </SheetAction>
          </>
        )}
      </Sheet>

      {/* Acciones de admin sobre un miembro */}
      <Sheet open={!!selected} onClose={() => setSelected(null)} title={selected?.displayName}>
        {selected && (
          <>
            {selected.role === 'member' ? (
              <SheetAction
                icon={<Crown size={18} />}
                hint="Podrá invitar, gestionar miembros y cambiar el nombre del hogar."
                onClick={() => {
                  setSelected(null)
                  void act(() => households.setRole(household.id, selected.uid, 'admin'), `${selected.displayName} ahora es admin`)
                }}
              >
                Hacer admin
              </SheetAction>
            ) : (
              <SheetAction
                icon={<ShieldOff size={18} />}
                disabled={wouldLeaveNoAdmin(members, selected.uid)}
                hint={wouldLeaveNoAdmin(members, selected.uid) ? 'Siempre tiene que haber al menos un admin.' : undefined}
                onClick={() => {
                  setSelected(null)
                  void act(() => households.setRole(household.id, selected.uid, 'member'), `${selected.displayName} ya no es admin`)
                }}
              >
                Quitar admin
              </SheetAction>
            )}
            <SheetAction
              icon={<UserMinus size={18} />}
              danger
              disabled={wouldLeaveNoAdmin(members, selected.uid)}
              onClick={() => {
                setSelected(null)
                setConfirmRemove(selected)
              }}
            >
              Sacar del hogar
            </SheetAction>
          </>
        )}
      </Sheet>

      <Sheet open={!!confirmRemove} onClose={() => setConfirmRemove(null)} title={`¿Sacar a ${confirmRemove?.displayName}?`}>
        <p className="mb-4 px-1 text-[14px] text-muted">Dejará de ver el hogar. Podrás invitarle de nuevo cuando quieras.</p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmRemove(null)}>
            Cancelar
          </Button>
          <Button
            className="flex-1 !bg-danger"
            onClick={() => {
              const m = confirmRemove!
              setConfirmRemove(null)
              void act(() => households.removeMember(household.id, m.uid), `${m.displayName} ya no está en el hogar`)
            }}
          >
            Sacar
          </Button>
        </div>
      </Sheet>

      <Sheet open={leaving} onClose={() => setLeaving(false)} title="¿Salir del hogar?">
        {iAmLastAdmin ? (
          <>
            <p className="mb-4 px-1 text-[14px] text-muted">
              Eres el único admin. Antes de salir, haz admin a otra persona del hogar.
            </p>
            <Button variant="secondary" className="w-full" onClick={() => setLeaving(false)}>
              Entendido
            </Button>
          </>
        ) : (
          <>
            <p className="mb-4 px-1 text-[14px] text-muted">
              {members.length === 1
                ? 'Eres la única persona del hogar. Si sales, nadie podrá volver a entrar en él.'
                : 'Dejarás de ver las cosas del hogar. Para volver necesitarás una invitación nueva.'}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setLeaving(false)}>
                Cancelar
              </Button>
              <Button className="flex-1 !bg-danger" onClick={() => households.leaveHousehold(household.id, me.uid)}>
                Salir
              </Button>
            </div>
          </>
        )}
      </Sheet>

      <Sheet open={renaming} onClose={() => setRenaming(false)} title="Nombre del hogar">
        <Field label="Nombre">
          <input className={inputClass} value={newName} maxLength={40} onChange={(e) => setNewName(e.target.value)} autoFocus />
        </Field>
        <Button
          className="mt-4 w-full"
          disabled={!newName.trim() || newName.trim() === household.name}
          onClick={() => {
            setRenaming(false)
            void act(() => households.renameHousehold(household.id, newName), 'Nombre cambiado')
          }}
        >
          Guardar
        </Button>
      </Sheet>
    </Screen>
  )
}
