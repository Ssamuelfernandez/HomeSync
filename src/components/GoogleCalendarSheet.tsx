import { RefreshCw } from 'lucide-react'
import { useGoogleCalendar } from '../state/google'
import { Chip, Switch } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, Card, Spinner } from './ui'

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 mb-2 px-1 text-[13px] font-medium text-muted">{children}</p>
}

function ago(iso: string, now = Date.now()): string {
  const min = Math.round((now - new Date(iso).getTime()) / 60_000)
  if (min < 1) return 'ahora mismo'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
}

/** Ajustes de Google Calendar de este usuario: qué ver y adónde copiar. */
export function GoogleCalendarSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const g = useGoogleCalendar()
  const { settings, calendars } = g
  const linked = g.status === 'connected' || g.status === 'expired'
  const shownIds = new Set(g.shownCalendars.map((c) => c.id))
  const writable = calendars?.filter((c) => c.writable) ?? []

  const toggleShown = (id: string, on: boolean) => {
    const next = new Set(shownIds)
    if (on) next.add(id)
    else next.delete(id)
    g.setSettings({ shown: [...next] })
  }

  return (
    <Sheet open={open} onClose={onClose} title="Google Calendar">
      {!linked ? (
        <>
          <Card className="space-y-2 text-[14px] leading-relaxed">
            <p>Conecta tu cuenta de Google para:</p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              <li>Ver tus eventos de Google (trabajo, médico…) junto a los de casa.</li>
              <li>Copiar los planes de HomeSync a tu Google Calendar, con sus avisos en el móvil.</li>
            </ul>
            <p className="text-[12.5px] text-muted">Tus eventos de Google solo los ves tú. HomeSync no los guarda.</p>
          </Card>
          <Button className="mt-4 w-full" onClick={() => void g.connect()} disabled={g.status === 'connecting'}>
            {g.status === 'connecting' && <Spinner />}
            Conectar con Google
          </Button>
        </>
      ) : (
        <>
          {g.status === 'expired' && (
            <Card className="mb-1 flex items-center gap-3 bg-sage-100">
              <p className="min-w-0 flex-1 text-[13.5px]">Por seguridad, el permiso de Google dura una hora. Renuévalo para seguir viendo y copiando.</p>
              <Button className="h-10 shrink-0 px-4 text-[14px]" onClick={() => void g.connect()}>
                Renovar
              </Button>
            </Card>
          )}

          <Label>Ver en HomeSync</Label>
          {calendars === undefined ? (
            <Card className="flex justify-center text-sage">
              <Spinner />
            </Card>
          ) : (
            <Card className="divide-y divide-line p-0">
              {calendars.map((c) => (
                <div key={c.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="size-3 shrink-0 rounded-full" style={{ background: c.color }} />
                  <span className="min-w-0 flex-1 truncate text-[15px]">{c.name}</span>
                  <Switch checked={shownIds.has(c.id)} onChange={(on) => toggleShown(c.id, on)} label={`Ver ${c.name}`} />
                </div>
              ))}
            </Card>
          )}

          <Label>Copiar los planes de HomeSync a</Label>
          <div className="-mx-1 flex flex-wrap gap-2 px-1">
            <Chip active={!settings.pushTo} onClick={() => void g.setPushTo(null)}>
              No copiar
            </Chip>
            {writable.map((c) => (
              <Chip key={c.id} active={settings.pushTo === c.id} onClick={() => void g.setPushTo(c.id)}>
                <span className="size-2.5 rounded-full" style={{ background: c.color }} />
                {c.name}
              </Chip>
            ))}
          </div>

          {settings.pushTo && (
            <Card className="mt-3 space-y-3">
              <div className="flex items-center gap-3">
                <span className="min-w-0 flex-1 text-[14.5px]">Incluir mis planes personales</span>
                <Switch checked={settings.includePersonal} onChange={(v) => g.setSettings({ includePersonal: v })} label="Incluir mis planes personales" />
              </div>
              <div className="flex items-center gap-3 border-t border-line pt-3">
                <p className="min-w-0 flex-1 text-[13px] text-muted" aria-live="polite">
                  {g.syncing
                    ? 'Copiando…'
                    : settings.lastSync
                      ? `${settings.lastCount === 1 ? '1 plan copiado' : `${settings.lastCount} planes copiados`} · ${ago(settings.lastSync)}`
                      : 'Aún no se ha copiado nada'}
                </p>
                <Button variant="secondary" className="h-10 shrink-0 px-4 text-[14px]" onClick={() => void g.syncNow()} disabled={g.syncing || g.status !== 'connected'}>
                  <RefreshCw size={15} className={g.syncing ? 'animate-spin' : ''} />
                  Copiar ahora
                </Button>
              </div>
            </Card>
          )}

          <p className="mt-3 px-1 text-[12px] leading-relaxed text-muted">
            La copia va en un solo sentido y se hace con la app abierta. Lo que cambies en Google no vuelve a HomeSync: edita los planes aquí. Si dejas de copiar, se borran las copias que hiciste.
          </p>

          <Button variant="ghost" className="mt-3 w-full text-muted" onClick={() => void g.disconnect()}>
            Desconectar Google
          </Button>
        </>
      )}
      {g.error && (
        <p role="alert" className="mt-3 px-1 text-[13px] text-danger">
          {g.error}
        </p>
      )}
    </Sheet>
  )
}
