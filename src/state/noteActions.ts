import { useToast } from '../components/Toast'
import type { Note, NoteInput } from '../data/types'
import { useActiveHousehold, useBackend } from './app'

/** Acciones sobre notas compartidas por Hoy y el tablero. */
export function useNoteActions() {
  const { notes } = useBackend()
  const { household, me } = useActiveHousehold()
  const toast = useToast()
  const hid = household.id

  const save = (input: NoteInput, note?: Note | null) => {
    if (note) void notes.updateNote(hid, note.id, input)
    else {
      void notes.createNote(hid, me.uid, input)
      toast('Nota guardada')
    }
  }

  const togglePin = (note: Note) => {
    void notes.updateNote(hid, note.id, { pinned: !note.pinned })
    toast(note.pinned ? 'Nota suelta' : 'Nota fijada')
  }

  const remove = (note: Note) => {
    void notes.deleteNote(hid, note.id)
    const { text, scope, pinned, color } = note
    toast('Nota borrada', { label: 'Deshacer', onClick: () => void notes.createNote(hid, me.uid, { text, scope, pinned, color }) })
  }

  return { save, togglePin, remove }
}
