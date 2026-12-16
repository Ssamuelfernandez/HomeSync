import { describe, expect, it } from 'vitest'
import type { Note } from '../data/types'
import { editedLabel, matchesQuery, notesInScope, sortNotes } from './notes'

const note = (id: string, extra: Partial<Note> = {}): Note => ({
  id,
  text: id,
  scope: 'household',
  ownerId: 'ana',
  createdAt: new Date(2026, 11, 1),
  updatedAt: new Date(2026, 11, 1),
  pinned: false,
  color: 'plain',
  ...extra,
})

describe('notas', () => {
  const all = [note('casa'), note('mia', { scope: 'personal' }), note('deBea', { scope: 'personal', ownerId: 'bea' })]

  it('filtra por Hogar · Mío', () => {
    expect(notesInScope(all, 'household', 'ana', true).map((n) => n.id)).toEqual(['casa'])
    expect(notesInScope(all, 'personal', 'ana', true).map((n) => n.id)).toEqual(['mia'])
    // Si vives solo, todo lo tuyo junto.
    expect(notesInScope(all, 'household', 'ana', false).map((n) => n.id)).toEqual(['casa', 'mia'])
  })

  it('pone las fijadas arriba y luego lo último tocado', () => {
    const sorted = sortNotes([
      note('vieja', { updatedAt: new Date(2026, 11, 1) }),
      note('nueva', { updatedAt: new Date(2026, 11, 10) }),
      note('fijada', { pinned: true, updatedAt: new Date(2026, 10, 1) }),
    ])
    expect(sorted.map((n) => n.id)).toEqual(['fijada', 'nueva', 'vieja'])
  })

  it('busca sin mayúsculas ni tildes', () => {
    expect(matchesQuery({ text: 'Contraseña del WiFi: pepino' }, 'contrasena')).toBe(true)
    expect(matchesQuery({ text: 'Teléfono del fontanero' }, 'TELEFONO')).toBe(true)
    expect(matchesQuery({ text: 'Algo' }, '  ')).toBe(true)
    expect(matchesQuery({ text: 'Algo' }, 'nada')).toBe(false)
  })

  it('dice cuándo se editó', () => {
    const now = new Date(2026, 11, 16, 18, 30)
    expect(editedLabel(new Date(2026, 11, 16, 18, 29, 50), now)).toBe('Ahora')
    expect(editedLabel(new Date(2026, 11, 16, 9, 5), now)).toBe('Hoy 09:05')
    expect(editedLabel(new Date(2026, 11, 15, 22, 0), now)).toBe('Ayer')
    expect(editedLabel(new Date(2026, 11, 2), now)).toBe('2 dic')
    expect(editedLabel(new Date(2025, 11, 2), now)).toMatch(/2025/)
  })
})
