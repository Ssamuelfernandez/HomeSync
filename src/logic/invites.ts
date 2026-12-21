import type { Invite } from '../data/types'

export const INVITE_DAYS = 7

export type InviteStatus = 'valid' | 'revoked' | 'expired' | 'missing'

export function inviteStatus(invite: Invite | null, now = new Date()): InviteStatus {
  if (!invite) return 'missing'
  if (invite.revoked) return 'revoked'
  if (invite.expiresAt.getTime() <= now.getTime()) return 'expired'
  return 'valid'
}

export function inviteExpiry(from = new Date()): Date {
  return new Date(from.getTime() + INVITE_DAYS * 24 * 60 * 60 * 1000)
}

export function inviteUrl(invite: Pick<Invite, 'householdId' | 'id'>, origin = window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, '')): string {
  return `${origin}/invitacion/${invite.householdId}/${invite.id}`
}

export interface InviteRef {
  householdId: string
  inviteId: string
}

/** Lee un enlace de invitación pegado (completo o solo la ruta). */
export function parseInviteInput(input: string): InviteRef | null {
  const match = input.trim().match(/invitacion\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)/)
  return match ? { householdId: match[1], inviteId: match[2] } : null
}

export function inviteStatusMessage(status: InviteStatus): string {
  switch (status) {
    case 'revoked':
      return 'Este enlace de invitación se ha anulado. Pide uno nuevo a alguien del hogar.'
    case 'expired':
      return 'Este enlace de invitación ha caducado. Pide uno nuevo a alguien del hogar.'
    case 'missing':
      return 'No encontramos esta invitación. Revisa que el enlace esté completo.'
    default:
      return ''
  }
}
