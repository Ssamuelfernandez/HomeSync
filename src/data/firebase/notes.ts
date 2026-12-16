import {
  collection,
  deleteDoc,
  doc,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import type { NoteRepository } from '../ports'
import type { Note, NoteInput } from '../types'
import { getDb, inBackground, toDate, watchMerged } from './app'

function toNote(id: string, d: DocumentData): Note {
  return {
    id,
    text: d.text,
    scope: d.scope,
    ownerId: d.ownerId,
    createdAt: toDate(d.createdAt),
    updatedAt: toDate(d.updatedAt),
    pinned: d.pinned === true,
    color: d.color ?? 'plain',
  }
}

export class FirestoreNoteRepository implements NoteRepository {
  private db: Firestore = getDb()

  private col = (hid: string) => collection(this.db, 'households', hid, 'notes')

  watchNotes(hid: string, uid: string, cb: (n: Note[]) => void) {
    const col = this.col(hid)
    return watchMerged(
      [query(col, where('scope', '==', 'household')), query(col, where('scope', '==', 'personal'), where('ownerId', '==', uid))],
      toNote,
      cb,
    )
  }

  async createNote(hid: string, uid: string, input: NoteInput) {
    const ref = doc(this.col(hid))
    inBackground(
      setDoc(ref, { ...input, text: input.text.trim(), ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }),
    )
    return ref.id
  }

  async updateNote(hid: string, noteId: string, patch: Partial<NoteInput>) {
    const data = patch.text !== undefined ? { ...patch, text: patch.text.trim() } : { ...patch }
    inBackground(updateDoc(doc(this.col(hid), noteId), { ...data, updatedAt: serverTimestamp() }))
  }

  async deleteNote(hid: string, noteId: string) {
    inBackground(deleteDoc(doc(this.col(hid), noteId)))
  }
}
