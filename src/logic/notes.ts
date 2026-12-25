/** Lógica pura de las notas rápidas. */
import type { Note, NoteColor, Scope } from '../data/types'
import { addDays, isSameDay } from './dates'

/** Colores de nota: fondo suave y borde, en la paleta de la app. */
export const NOTE_COLORS: { value: NoteColor; label: string; bg: string; ring: string }[] = [
  { value: 'plain', label: 'Blanco', bg: '#FFFFFF', ring: '#E9E2D7' },
  { value: 'sage', label: 'Salvia', bg: '#DFE7DE', ring: '#A7B8A7' },
  { value: 'sand', label: 'Arena', bg: '#E8DED0', ring: '#C9BDAF' },
  { value: 'rose', label: 'Melocotón', bg: '#F5E3D8', ring: '#E2B9AE' },
  { value: 'sky', label: 'Cielo', bg: '#DCE5EE', ring: '#AFC3D3' },
  { value: 'butter', label: 'Mantequilla', bg: '#F3E9CB', ring: '#E1CF92' },
]

export const NOTE_MAX = 500

export function noteColor(c: NoteColor) {
  return NOTE_COLORS.find((x) => x.value === c) ?? NOTE_COLORS[0]
}

/**
 * Si la nota tiene varias líneas y la primera es corta, hace de título.
 * Así "Wifi" se encuentra de un vistazo sin pedir un título aparte.
 */
export function splitNote(text: string): { title: string | null; body: string } {
  const i = text.indexOf('\n')
  const first = text.slice(0, i).trim()
  if (i < 0 || !first || first.length > 60) return { title: null, body: text }
  return { title: first, body: text.slice(i + 1).trimStart() }
}

/** Notas según el selector Hogar · Mío. Si vives solo, todas las que ves. */
export function notesInScope(notes: Note[], scope: Scope, me: string, showToggle: boolean): Note[] {
  if (!showToggle) return notes.filter((n) => n.scope === 'household' || n.ownerId === me)
  if (scope === 'household') return notes.filter((n) => n.scope === 'household')
  return notes.filter((n) => n.scope === 'personal' && n.ownerId === me)
}

/** Fijadas primero; dentro de cada grupo, lo último tocado arriba. */
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.getTime() - a.updatedAt.getTime())
}

/** Busca sin tener en cuenta mayúsculas ni tildes. */
export function matchesQuery(note: Pick<Note, 'text'>, q: string): boolean {
  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const needle = norm(q.trim())
  return !needle || norm(note.text).includes(needle)
}

/** "Ahora", "Hoy 18:05", "Ayer", "12 dic". */
export function editedLabel(d: Date, now = new Date()): string {
  if (now.getTime() - d.getTime() < 60_000) return 'Ahora'
  if (isSameDay(d, now)) return `Hoy ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  if (isSameDay(d, addDays(now, -1))) return 'Ayer'
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
  if (d.getFullYear() !== now.getFullYear()) opts.year = 'numeric'
  return new Intl.DateTimeFormat('es-ES', opts).format(d).replace('.', '')
}
