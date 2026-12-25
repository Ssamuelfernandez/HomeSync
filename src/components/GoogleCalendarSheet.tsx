import { CalendarSync, Eye, RefreshCw } from 'lucide-react'
import { useGoogleCalendar } from '../state/google'
import { Chip, SwitchRow } from './Checkbox'
import { Sheet } from './Sheet'
import { Button, Card, FormLabel, Spinner } from './ui'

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
          <Card className="space-y-2 p-4 text-[15px] leading-relaxed">
            <p>Conecta tu cuenta de Google para:</p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              <li>Ver tus eventos de Google (trabajo, médico…) junto a los de casa.</li>
              <li>Copiar los planes de HomeSync a tu Google Calendar, con sus avisos en el móvil.</li>
            </ul>
            <p className="text-[13px] text-muted">Tus eventos de Google solo los ves tú. HomeSync no los guarda.</p>
          </Card>
          <Button className="mt-4 w-full" onClick={() => void g.connect()} disabled={g.status === 'connecting'}>
            {g.status === 'connecting' && <Spinner />}
            Conectar con Google
          </Button>
        </>
      ) : (
        <>
          {g.status === 'expired' && (
            <div className="flex items-center gap-3 rounded-card bg-plan-100 p-4">
              <p className="min-w-0 flex-1 text-[14px] leading-snug">Por seguridad, el permiso de Google dura una hora. Renuévalo para seguir viendo y copiando.</p>
              <Button size="sm" className="shrink-0" onClick={() => void g.connect()}>
                Renovar
              </Button>
            </div>
          )}

          <FormLabel icon={<Eye size={18} />}>Ver en HomeSync</FormLabel>
          {calendars === undefined ? (
            <Card className="flex justify-center p-4 text-sage">
              <Spinner />
            </Card>
          ) : (
            <Card className="divide-y divide-line">
              {calendars.map((c) => (
                <SwitchRow
                  key={c.id}
                  title={c.name}
                  dot={c.color}
                  checked={shownIds.has(c.id)}
                  onChange={(on) => toggleShown(c.id, on)}
                />
              ))}
            </Card>
          )}

          <FormLabel icon={<CalendarSync size={18} />}>Copiar los planes de HomeSync a</FormLabel>
          <div className="flex flex-wrap gap-1.5">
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
            <Card className="mt-3 divide-y divide-line">
              <SwitchRow title="Incluir mis planes personales" checked={settings.includePersonal} onChange={(v) => g.setSettings({ includePersonal: v })} />
              <div className="flex items-center gap-3 py-2 pr-2 pl-4">
                <p className="min-w-0 flex-1 text-[14px] text-muted" aria-live="polite">
                  {g.syncing
                    ? 'Copiando…'
                    : settings.lastSync
                      ? `${settings.lastCount === 1 ? '1 plan copiado' : `${settings.lastCount} planes copiados`} ${ago(settings.lastSync)}`
                      : 'Aún no se ha copiado nada'}
                </p>
                <Button variant="ghost" size="sm" className="shrink-0 text-sage" onClick={() => void g.syncNow()} disabled={g.syncing || g.status !== 'connected'}>
                  <RefreshCw size={15} className={g.syncing ? 'animate-spin' : ''} />
                  Copiar ahora
                </Button>
              </div>
            </Card>
          )}

          <p className="mt-3 px-1 text-[13px] leading-relaxed text-muted">
            La copia va en un solo sentido y se hace con la app abierta. Lo que cambies en Google no vuelve a HomeSync: edita los planes aquí. Si dejas de copiar, se borran las copias que hiciste.
          </p>

          <Button variant="ghost" className="mt-3 w-full text-muted" onClick={() => void g.disconnect()}>
            Desconectar Google
          </Button>
        </>
      )}
      {g.error && (
        <p role="alert" className="mt-3 px-1 text-[14px] text-danger">
          {g.error}
        </p>
      )}
    </Sheet>
  )
}
