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
import type { EventRepository } from '../ports'
import type { CalendarEvent, EventInput } from '../types'
import { getDb, inBackground, toDate, watchMerged } from './app'

function toEvent(id: string, d: DocumentData): CalendarEvent {
  return {
    id,
    title: d.title,
    scope: d.scope,
    ownerId: d.ownerId,
    createdAt: toDate(d.createdAt),
    date: d.date,
    start: d.start ?? null,
    end: d.end ?? null,
    who: Array.isArray(d.who) ? d.who : [],
    repeat: d.repeat ?? null,
    note: d.note ?? '',
  }
}

export class FirestoreEventRepository implements EventRepository {
  private db: Firestore = getDb()

  private col = (hid: string) => collection(this.db, 'households', hid, 'events')

  watchEvents(hid: string, uid: string, cb: (e: CalendarEvent[]) => void) {
    const col = this.col(hid)
    return watchMerged(
      [query(col, where('scope', '==', 'household')), query(col, where('scope', '==', 'personal'), where('ownerId', '==', uid))],
      toEvent,
      cb,
    )
  }

  async createEvent(hid: string, uid: string, input: EventInput) {
    const ref = doc(this.col(hid))
    inBackground(setDoc(ref, { ...input, title: input.title.trim(), note: input.note.trim(), ownerId: uid, createdAt: serverTimestamp() }))
    return ref.id
  }

  async updateEvent(hid: string, eventId: string, patch: Partial<EventInput>) {
    inBackground(updateDoc(doc(this.col(hid), eventId), { ...patch }))
  }

  async deleteEvent(hid: string, eventId: string) {
    inBackground(deleteDoc(doc(this.col(hid), eventId)))
  }
}
