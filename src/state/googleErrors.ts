import { GoogleCalendarError } from '../data/ports'

/** Explica en español un error de Google Calendar. */
export function googleErrorText(err: unknown): string {
  if (err instanceof GoogleCalendarError) {
    if (err.reason === 'expired') return 'El permiso de Google ha caducado. Toca «Renovar» para seguir.'
    if (err.reason === 'api-disabled') return 'La API de Google Calendar no está activada en este proyecto. Mira la guía (docs/google-calendar.md).'
    if (err.reason === 'no-permission') return 'Google no dio permiso para el calendario. Vuelve a conectar y marca las casillas de Calendar.'
    return err.message || 'No se pudo hablar con Google.'
  }
  return 'No se pudo hablar con Google.'
}
