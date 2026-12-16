/**
 * Estado de Google Calendar: conexión, ajustes de este usuario en este dispositivo,
 * eventos de Google para mostrar y copia automática de los eventos de HomeSync.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { GoogleCalendar, GoogleEvent, GoogleStatus } from '../data/types'
import { eventsToSync, planSync, toGoogleBody } from '../logic/googleSync'
import { useActiveHousehold, useBackend, useUser } from './app'
import { useEvents } from './content'
import { googleErrorText } from './googleErrors'

export interface GoogleSettings {
  /** Calendarios de Google que se ven en HomeSync. null = el principal. */
  shown: string[] | null
  /** Calendario de Google al que se copian los eventos de HomeSync. null = no se copian. */
  pushTo: string | null
  /** Copiar también mis eventos personales. */
  includePersonal: boolean
  /** Última copia correcta (ISO) y cuántos eventos había. */
  lastSync: string | null
  lastCount: number
}

const DEFAULTS: GoogleSettings = { shown: null, pushTo: null, includePersonal: true, lastSync: null, lastCount: 0 }
const settingsKey = (uid: string) => `homesync-gcal-settings-${uid}`

interface GoogleState {
  /** false si Google Calendar no está activado en este despliegue. */
  available: boolean
  status: GoogleStatus
  settings: GoogleSettings
  setSettings: (patch: Partial<GoogleSettings>) => void
  calendars: GoogleCalendar[] | undefined
  /** Calendarios que se ven ahora. */
  shownCalendars: GoogleCalendar[]
  connect: () => Promise<void>
  disconnect: () => Promise<void>
  syncing: boolean
  error: string | null
  syncNow: () => Promise<void>
  /** Cambia el calendario de destino y borra las copias que hice en el anterior. */
  setPushTo: (calendarId: string | null) => Promise<void>
}

const GoogleContext = createContext<GoogleState | null>(null)

export function GoogleCalendarProvider({ children }: { children: ReactNode }) {
  const { google } = useBackend()
  const { household, me, members } = useActiveHousehold()
  const user = useUser()
  const allEvents = useEvents()
  const [status, setStatus] = useState<GoogleStatus>('disconnected')
  const [settings, setSettingsState] = useState<GoogleSettings>(() => {
    try {
      return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(settingsKey(me.uid)) ?? '{}') }
    } catch {
      return DEFAULTS
    }
  })
  const [calendars, setCalendars] = useState<GoogleCalendar[]>()
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => google?.onStatusChanged(setStatus), [google])

  const setSettings = useCallback(
    (patch: Partial<GoogleSettings>) =>
      setSettingsState((prev) => {
        const next = { ...prev, ...patch }
        localStorage.setItem(settingsKey(me.uid), JSON.stringify(next))
        return next
      }),
    [me.uid],
  )

  // La lista de calendarios se pide al conectar.
  useEffect(() => {
    if (!google || status !== 'connected') return
    let alive = true
    google
      .listCalendars()
      .then((c) => alive && setCalendars(c))
      .catch((e) => alive && setError(googleErrorText(e)))
    return () => {
      alive = false
    }
  }, [google, status])

  const shownCalendars = useMemo(() => {
    if (!calendars) return []
    return settings.shown === null ? calendars.filter((c) => c.primary) : calendars.filter((c) => settings.shown!.includes(c.id))
  }, [calendars, settings.shown])

  /* ---------- Copia a Google ---------- */

  const bodies = useMemo(() => {
    if (!allEvents || !settings.pushTo) return null
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    return eventsToSync(allEvents, me.uid, settings.includePersonal).map((e) => toGoogleBody(e, household.id, members, tz))
  }, [allEvents, settings.pushTo, settings.includePersonal, me.uid, household.id, members])

  const running = useRef(false)
  const again = useRef(false)
  const latest = useRef({ bodies, pushTo: settings.pushTo })
  useEffect(() => {
    latest.current = { bodies, pushTo: settings.pushTo }
  }, [bodies, settings.pushTo])

  const syncNow = useCallback(async () => {
    if (!google) return
    if (running.current) {
      again.current = true
      return
    }
    running.current = true
    setSyncing(true)
    try {
      do {
        again.current = false
        const { bodies, pushTo } = latest.current
        if (!bodies || !pushTo) break
        const remote = await google.listSynced(pushTo, household.id)
        const plan = planSync(bodies, remote, me.uid)
        for (const b of plan.insert) await google.putEvent(pushTo, b, false)
        for (const b of plan.update) await google.putEvent(pushTo, b, true)
        for (const id of plan.remove) await google.deleteEvent(pushTo, id)
        setSettings({ lastSync: new Date().toISOString(), lastCount: bodies.length })
        setError(null)
      } while (again.current)
    } catch (e) {
      console.error('HomeSync: error al copiar a Google Calendar', e)
      setError(googleErrorText(e))
    } finally {
      running.current = false
      setSyncing(false)
    }
  }, [google, household.id, me.uid, setSettings])

  const setPushTo = useCallback(
    async (calendarId: string | null) => {
      const prev = settings.pushTo
      setSettings({ pushTo: calendarId, lastSync: null, lastCount: 0 })
      if (!google || !prev || prev === calendarId || status !== 'connected') return
      try {
        // Con la lista local vacía, el plan solo borra: justo lo mío en el calendario anterior.
        const { remove } = planSync([], await google.listSynced(prev, household.id), me.uid)
        for (const id of remove) await google.deleteEvent(prev, id)
      } catch (e) {
        setError(googleErrorText(e))
      }
    },
    [google, status, settings.pushTo, setSettings, household.id, me.uid],
  )

  // Copia automática: un momento después de cada cambio, mientras haya permiso.
  const fingerprint = bodies ? `${settings.pushTo}|${bodies.map((b) => b.extendedProperties.private.hsHash + b.id).join()}` : null
  useEffect(() => {
    if (status !== 'connected' || !fingerprint) return
    const t = setTimeout(() => void syncNow(), 1500)
    return () => clearTimeout(t)
  }, [status, fingerprint, syncNow])

  const value = useMemo<GoogleState>(
    () => ({
      available: Boolean(google),
      status,
      settings,
      setSettings,
      calendars,
      shownCalendars,
      connect: async () => {
        setError(null)
        try {
          await google?.connect(user.email)
        } catch (e) {
          setError(googleErrorText(e))
        }
      },
      disconnect: async () => {
        await google?.disconnect()
        setCalendars(undefined)
        setError(null)
      },
      syncing,
      error,
      syncNow,
      setPushTo,
    }),
    [google, status, settings, setSettings, calendars, shownCalendars, syncing, error, syncNow, setPushTo, user.email],
  )

  return <GoogleContext.Provider value={value}>{children}</GoogleContext.Provider>
}

export function useGoogleCalendar(): GoogleState {
  const g = useContext(GoogleContext)
  if (!g) throw new Error('useGoogleCalendar fuera de GoogleCalendarProvider')
  return g
}

/** Eventos de Google entre dos días, de los calendarios visibles. Vacío si no hay conexión. */
export function useGoogleEvents(from: string, to: string): GoogleEvent[] {
  const { google } = useBackend()
  const { status, shownCalendars } = useGoogleCalendar()
  const [state, setState] = useState<{ key: string; value: GoogleEvent[] }>()
  const key = `${from}/${to}/${shownCalendars.map((c) => c.id).join()}`
  const active = Boolean(google) && status === 'connected' && shownCalendars.length > 0

  useEffect(() => {
    if (!google || !active) return
    let alive = true
    google
      .listEvents(shownCalendars, from, to)
      .then((value) => alive && setState({ key, value }))
      .catch((e) => console.error('HomeSync: no se pudieron leer los eventos de Google', e))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [google, active, key])

  // Si caduca el permiso, se siguen viendo los últimos que se cargaron.
  return (status === 'connected' || status === 'expired') && state?.key === key ? state.value : []
}
