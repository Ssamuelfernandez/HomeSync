import { CalendarSync, ChevronRight, Copy, Crown, Link2, LogOut, type LucideIcon, Pencil, Share2, ShieldOff, UserMinus, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar } from '../components/Avatar'
import { GoogleCalendarSheet } from '../components/GoogleCalendarSheet'
import { BackHeader } from '../components/Headers'
import { Sheet, SheetAction } from '../components/Sheet'
import { useToast } from '../components/Toast'
import { Badge, Button, Card, Field, inputClass, SectionTitle, Spinner } from '../components/ui'
import type { GoogleStatus, Invite, Member } from '../data/types'
import { inviteStatus, inviteUrl } from '../logic/invites'
import { sortMembers, wouldLeaveNoAdmin } from '../logic/members'
import { useActiveHousehold, useBackend } from '../state/app'
import { useGoogleCalendar } from '../state/google'
import { Screen } from './AppLayout'

const shortDate = (d: Date) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

const GOOGLE_STATUS: Record<GoogleStatus, string> = {
  disconnected: 'Ver aquí tus eventos de Google',
  connecting: 'Conectando…',
  connected: 'Conectado',
  expired: 'En pausa: toca para renovar el permiso',
}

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
  const navigate = useNavigate()
  const [invites, setInvites] = useState<Invite[]>([])
  const [selected, setSelected] = useState<Member | null>(null)
  const [confirmRemove, setConfirmRemove] = useState<Member | null>(null)
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState(household.name)
  const [leaving, setLeaving] = useState(false)
  const [creating, setCreating] = useState(false)
  const [fresh, setFresh] = useState<Invite | null>(null)
  const [googleOpen, setGoogleOpen] = useState(false)
  const google = useGoogleCalendar()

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
      <BackHeader
        fallback="/"
        title={<span className="line-clamp-2">{household.name}</span>}
        detail={members.length === 1 ? 'Solo tú, por ahora' : `${members.length} personas`}
        action={
          isAdmin && (
            <button
              aria-label="Cambiar nombre del hogar"
              onClick={() => {
                setNewName(household.name)
                setRenaming(true)
              }}
              className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted active:bg-track"
            >
              <Pencil size={19} />
            </button>
          )
        }
      />

      <SectionTitle>Quién vive aquí</SectionTitle>
      <Card className="divide-y divide-line">
        {sorted.map((m) => {
          const isMe = m.uid === me.uid
          const note = isMe ? (m.note ? `Tú. ${m.note}` : 'Tú. Añade un dato útil para casa') : m.note
          const content = (
            <>
              <Avatar member={m} size={44} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-[16px] leading-[22px] font-semibold">{m.displayName}</span>
                  {m.role === 'admin' && <Badge>Admin</Badge>}
                </span>
                {note && <span className="line-clamp-2 text-[14px] leading-[19px] text-muted">{note}</span>}
              </span>
              {(isMe || isAdmin) && <ChevronRight size={20} className="shrink-0 text-faint" />}
            </>
          )
          const cls = 'flex min-h-[68px] w-full items-center gap-3 px-3.5 py-2.5 text-left'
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
          <Button className="mt-4 w-full" onClick={createInvite} disabled={creating}>
            {creating ? <Spinner /> : <Link2 size={19} strokeWidth={2.2} />}
            Invitar a alguien
          </Button>
          {activeInvites.length > 0 && (
            <>
              <SectionTitle>Invitaciones abiertas</SectionTitle>
              <Card className="divide-y divide-line">
                {activeInvites.map((i) => (
                  <div key={i.id} className="flex min-h-15 items-center gap-1 pr-1.5 pl-3.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px] leading-[21px] font-medium">Enlace de invitación</span>
                      <span className="block text-[13px] leading-[18px] text-muted">Caduca el {shortDate(i.expiresAt)}</span>
                    </span>
                    <button aria-label="Copiar enlace" onClick={() => copy(i)} className="grid size-11 place-items-center rounded-full text-sage active:bg-ivory">
                      <Copy size={18} />
                    </button>
                    <button
                      aria-label="Anular enlace"
                      onClick={() => act(() => households.revokeInvite(household.id, i.id), 'Enlace anulado')}
                      className="grid size-11 place-items-center rounded-full text-danger active:bg-ivory"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </Card>
            </>
          )}
        </>
      )}

      <SectionTitle>Ajustes</SectionTitle>
      <Card className="divide-y divide-line">
        <SettingRow Icon={UserRound} title="Mi perfil" text="Nombre, avatar y color" onClick={() => navigate('/hogar/perfil')} />
        {google.available && (
          <SettingRow Icon={CalendarSync} title="Google Calendar" text={GOOGLE_STATUS[google.status]} alert={google.status === 'expired'} onClick={() => setGoogleOpen(true)} />
        )}
        <SettingRow Icon={LogOut} title="Cerrar sesión" onClick={() => auth.signOut()} />
      </Card>
      <button onClick={() => setLeaving(true)} className="mx-auto mt-3 block min-h-11 px-4 text-[15px] font-semibold text-danger">
        Salir del hogar
      </button>

      <GoogleCalendarSheet open={googleOpen} onClose={() => setGoogleOpen(false)} />

      {/* Nuevo enlace */}
      <Sheet open={!!fresh} onClose={() => setFresh(null)} title="Enlace listo">
        {fresh && (
          <>
            <p className="mb-3 px-1 text-[15px] text-muted">Quien lo abra podrá unirse a {household.name} durante 7 días.</p>
            <div className="mb-3 truncate rounded-2xl bg-white px-4 py-3.5 text-[14px] text-muted shadow-soft">{inviteUrl(fresh)}</div>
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
      <Sheet open={!!selected} onClose={() => setSelected(null)} title={selected?.displayName ?? ''}>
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
        <p className="mb-4 px-1 text-[15px] text-muted">Dejará de ver el hogar. Podrás invitarle de nuevo cuando quieras.</p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmRemove(null)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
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
            <p className="mb-4 px-1 text-[15px] text-muted">
              Eres el único admin. Antes de salir, haz admin a otra persona del hogar.
            </p>
            <Button variant="secondary" className="w-full" onClick={() => setLeaving(false)}>
              Entendido
            </Button>
          </>
        ) : (
          <>
            <p className="mb-4 px-1 text-[15px] text-muted">
              {members.length === 1
                ? 'Eres la única persona del hogar. Si sales, nadie podrá volver a entrar en él.'
                : 'Dejarás de ver las cosas del hogar. Para volver necesitarás una invitación nueva.'}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setLeaving(false)}>
                Cancelar
              </Button>
              <Button variant="danger" className="flex-1" onClick={() => households.leaveHousehold(household.id, me.uid)}>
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

/** Fila de ajustes: icono, qué es y cómo está. */
function SettingRow({ Icon, title, text, alert, onClick }: { Icon: LucideIcon; title: string; text?: string; alert?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex min-h-15 w-full items-center gap-3 px-3.5 py-2 text-left">
      <span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-ivory text-sage">
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] leading-[21px] font-medium">{title}</span>
        {text && <span className={`block truncate text-[13px] leading-[18px] ${alert ? 'text-danger' : 'text-muted'}`}>{text}</span>}
      </span>
      <ChevronRight size={20} className="shrink-0 text-faint" />
    </button>
  )
}
