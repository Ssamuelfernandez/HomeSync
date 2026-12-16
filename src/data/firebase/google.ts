/**
 * Google Calendar desde el navegador, sin servidor.
 * El permiso se pide con la misma cuenta de Google del login (Firebase Auth) y dura una hora;
 * después hay que renovarlo con un toque. Nada de esto se guarda en Firestore.
 */
import { getAuth, getRedirectResult, GoogleAuthProvider, reauthenticateWithPopup, reauthenticateWithRedirect, type UserCredential } from 'firebase/auth'
import { fromGoogleApi, HS_TAG, type GoogleApiEvent } from '../../logic/googleSync'
import { fromKey } from '../../logic/tasks'
import { addDays } from '../../logic/dates'
import { GoogleCalendarError, type GoogleCalendarService } from '../ports'
import type { GoogleCalendar, GoogleEvent, GoogleEventBody, GoogleStatus, SyncedGoogleEvent } from '../types'
import { getFirebaseApp } from './app'

const API = 'https://www.googleapis.com/calendar/v3'
const SCOPES = ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.calendarlist.readonly']
const TOKEN_KEY = 'homesync-gcal-token'
const REDIRECT_KEY = 'homesync-gcal-redirect'

interface StoredToken {
  token: string
  expiresAt: number
}

export class FirebaseGoogleCalendarService implements GoogleCalendarService {
  private auth = getAuth(getFirebaseApp())
  private listeners = new Set<(s: GoogleStatus) => void>()
  private connecting = false
  private timer: ReturnType<typeof setTimeout> | undefined

  constructor() {
    // Vuelta de una redirección (móviles que bloquean la ventana emergente).
    if (sessionStorage.getItem(REDIRECT_KEY)) {
      sessionStorage.removeItem(REDIRECT_KEY)
      void getRedirectResult(this.auth)
        .then((r) => r && this.saveToken(r))
        .catch((e) => console.error('HomeSync: no se pudo conectar con Google Calendar', e))
    }
    this.scheduleExpiry()
  }

  private stored(): StoredToken | null {
    try {
      return JSON.parse(localStorage.getItem(TOKEN_KEY) ?? 'null') as StoredToken | null
    } catch {
      return null
    }
  }

  private status(): GoogleStatus {
    if (this.connecting) return 'connecting'
    const t = this.stored()
    if (!t) return 'disconnected'
    return t.expiresAt > Date.now() ? 'connected' : 'expired'
  }

  private emit() {
    const s = this.status()
    this.listeners.forEach((l) => l(s))
  }

  private scheduleExpiry() {
    clearTimeout(this.timer)
    const t = this.stored()
    if (t && t.expiresAt > Date.now()) this.timer = setTimeout(() => this.emit(), t.expiresAt - Date.now() + 500)
  }

  private saveToken(result: UserCredential) {
    const token = GoogleAuthProvider.credentialFromResult(result)?.accessToken
    if (!token) throw new GoogleCalendarError('other', 'Google no devolvió permiso')
    // Google da una hora; renovamos un poco antes para no quedarnos a medias.
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt: Date.now() + 55 * 60_000 } satisfies StoredToken))
    this.scheduleExpiry()
    this.emit()
  }

  onStatusChanged(cb: (s: GoogleStatus) => void) {
    this.listeners.add(cb)
    queueMicrotask(() => cb(this.status()))
    return () => {
      this.listeners.delete(cb)
    }
  }

  async connect(email: string) {
    const user = this.auth.currentUser
    if (!user) throw new GoogleCalendarError('other', 'Sin sesión')
    const provider = new GoogleAuthProvider()
    SCOPES.forEach((s) => provider.addScope(s))
    provider.setCustomParameters({ login_hint: email })
    this.connecting = true
    this.emit()
    try {
      this.saveToken(await reauthenticateWithPopup(user, provider))
    } catch (err) {
      const code = (err as { code?: string }).code
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        sessionStorage.setItem(REDIRECT_KEY, '1')
        await reauthenticateWithRedirect(user, provider)
        return
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return
      if (code === 'auth/user-mismatch') throw new GoogleCalendarError('other', 'Usa la misma cuenta de Google con la que entraste en HomeSync.')
      throw err
    } finally {
      this.connecting = false
      this.emit()
    }
  }

  async disconnect() {
    const t = this.stored()
    localStorage.removeItem(TOKEN_KEY)
    clearTimeout(this.timer)
    this.emit()
    // Retira el permiso en Google. Si falla (sin conexión), caduca solo en menos de una hora.
    if (t) await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(t.token)}`, { method: 'POST' }).catch(() => {})
  }

  /** Llamada a la API con el permiso actual. Traduce los errores a algo que la interfaz sepa explicar. */
  private async api<T>(path: string, init: RequestInit = {}): Promise<T | null> {
    const t = this.stored()
    if (!t || t.expiresAt <= Date.now()) {
      this.emit()
      throw new GoogleCalendarError('expired')
    }
    const res = await fetch(`${API}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${t.token}`, 'Content-Type': 'application/json', ...init.headers },
    })
    if (res.ok) return res.status === 204 ? null : ((await res.json()) as T)
    if (res.status === 401) {
      // El permiso ya no vale: lo marcamos como caducado.
      localStorage.setItem(TOKEN_KEY, JSON.stringify({ ...t, expiresAt: 0 }))
      this.emit()
      throw new GoogleCalendarError('expired')
    }
    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string; errors?: { reason?: string }[] } }
    const reason = body.error?.errors?.[0]?.reason
    if (res.status === 403 && reason === 'accessNotConfigured') throw new GoogleCalendarError('api-disabled', body.error?.message)
    if (res.status === 403 && (reason === 'insufficientPermissions' || reason === 'forbidden'))
      throw new GoogleCalendarError('no-permission', body.error?.message)
    throw new GoogleCalendarError('other', body.error?.message ?? `HTTP ${res.status}`, res.status)
  }

  async listCalendars(): Promise<GoogleCalendar[]> {
    type Item = { id: string; summary?: string; summaryOverride?: string; backgroundColor?: string; primary?: boolean; accessRole?: string }
    const data = await this.api<{ items?: Item[] }>('/users/me/calendarList?minAccessRole=reader&maxResults=250')
    return (data?.items ?? []).map((c) => ({
      id: c.id,
      name: c.summaryOverride || c.summary || c.id,
      color: c.backgroundColor ?? '#9AA59B',
      primary: Boolean(c.primary),
      writable: c.accessRole === 'owner' || c.accessRole === 'writer',
    }))
  }

  async listEvents(calendars: GoogleCalendar[], from: string, to: string): Promise<GoogleEvent[]> {
    const params = new URLSearchParams({
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '250',
      timeMin: fromKey(from).toISOString(),
      timeMax: addDays(fromKey(to), 1).toISOString(),
    })
    const lists = await Promise.all(
      calendars.map(async (c) => {
        const data = await this.api<{ items?: GoogleApiEvent[] }>(`/calendars/${encodeURIComponent(c.id)}/events?${params}`)
        return (data?.items ?? []).map((raw) => fromGoogleApi(raw, c.id, c.color)).filter((e): e is GoogleEvent => !!e)
      }),
    )
    return lists.flat()
  }

  async listSynced(calendarId: string, householdId: string): Promise<SyncedGoogleEvent[]> {
    const out: SyncedGoogleEvent[] = []
    let pageToken: string | undefined
    do {
      const params = new URLSearchParams({ privateExtendedProperty: `${HS_TAG}=${householdId}`, maxResults: '2500', showDeleted: 'false' })
      if (pageToken) params.set('pageToken', pageToken)
      const data = await this.api<{ items?: GoogleApiEvent[]; nextPageToken?: string }>(`/calendars/${encodeURIComponent(calendarId)}/events?${params}`)
      for (const raw of data?.items ?? []) {
        if (raw.status === 'cancelled') continue
        const p = raw.extendedProperties?.private ?? {}
        out.push({ id: raw.id, hash: p.hsHash ?? '', owner: p.hsOwner ?? 'household' })
      }
      pageToken = data?.nextPageToken
    } while (pageToken)
    return out
  }

  async putEvent(calendarId: string, body: GoogleEventBody, exists: boolean) {
    const base = `/calendars/${encodeURIComponent(calendarId)}/events`
    const update = () => this.api(`${base}/${body.id}`, { method: 'PUT', body: JSON.stringify(body) })
    if (exists) return void (await update())
    try {
      await this.api(base, { method: 'POST', body: JSON.stringify(body) })
    } catch (err) {
      // 409: ese id ya existió (se borró antes). Se recupera actualizándolo.
      if (err instanceof GoogleCalendarError && err.status === 409) return void (await update())
      throw err
    }
  }

  async deleteEvent(calendarId: string, eventId: string) {
    try {
      await this.api(`/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`, { method: 'DELETE' })
    } catch (err) {
      // Ya no estaba: perfecto.
      if (err instanceof GoogleCalendarError && (err.status === 404 || err.status === 410)) return
      throw err
    }
  }
}
