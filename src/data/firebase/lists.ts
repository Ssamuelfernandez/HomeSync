import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import type { ListRepository } from '../ports'
import type { ListInput, ListItem, ShoppingList } from '../types'
import { getDb, inBackground, toDate, watchMerged } from './app'

function toList(id: string, d: DocumentData): ShoppingList {
  return { id, name: d.name, store: d.store ?? '', scope: d.scope, ownerId: d.ownerId, createdAt: toDate(d.createdAt) }
}

function toItem(id: string, d: DocumentData): ListItem {
  return {
    id,
    text: d.text,
    checked: d.checked === true,
    addedBy: d.addedBy,
    checkedBy: d.checkedBy ?? null,
    createdAt: toDate(d.createdAt),
  }
}

export class FirestoreListRepository implements ListRepository {
  private db: Firestore = getDb()

  private listsCol = (hid: string) => collection(this.db, 'households', hid, 'lists')
  private itemsCol = (hid: string, listId: string) => collection(this.db, 'households', hid, 'lists', listId, 'items')

  watchLists(hid: string, uid: string, cb: (l: ShoppingList[]) => void) {
    const col = this.listsCol(hid)
    return watchMerged(
      [query(col, where('scope', '==', 'household')), query(col, where('scope', '==', 'personal'), where('ownerId', '==', uid))],
      toList,
      (lists) => cb(lists.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())),
    )
  }

  watchItems(hid: string, listId: string, cb: (i: ListItem[]) => void) {
    return onSnapshot(
      this.itemsCol(hid, listId),
      (snap) => cb(snap.docs.map((d) => toItem(d.id, d.data()))),
      () => cb([]),
    )
  }

  async createList(hid: string, uid: string, input: ListInput) {
    const ref = doc(this.listsCol(hid))
    inBackground(
      setDoc(ref, {
        name: input.name.trim(),
        store: input.store.trim(),
        scope: input.scope,
        ownerId: uid,
        createdAt: serverTimestamp(),
      }),
    )
    return ref.id
  }

  updateList(hid: string, listId: string, patch: Partial<ListInput>) {
    return updateDoc(doc(this.listsCol(hid), listId), { ...patch })
  }

  async deleteList(hid: string, listId: string) {
    const items = await getDocs(this.itemsCol(hid, listId))
    // Un lote admite 500 escrituras: borramos los artículos por tandas y la lista al final.
    const refs = items.docs.map((d) => d.ref)
    for (let i = 0; i < refs.length; i += 450) {
      const batch = writeBatch(this.db)
      refs.slice(i, i + 450).forEach((r) => batch.delete(r))
      await batch.commit()
    }
    const batch = writeBatch(this.db)
    batch.delete(doc(this.listsCol(hid), listId))
    await batch.commit()
  }

  async addItem(hid: string, listId: string, uid: string, text: string) {
    // No esperamos al servidor: sin conexión se guarda en local y se sube al volver.
    inBackground(setDoc(doc(this.itemsCol(hid, listId)), {
      text: text.trim(),
      checked: false,
      addedBy: uid,
      checkedBy: null,
      createdAt: serverTimestamp(),
    }))
  }

  async updateItem(hid: string, listId: string, itemId: string, patch: Partial<Pick<ListItem, 'text' | 'checked' | 'checkedBy'>>) {
    inBackground(updateDoc(doc(this.itemsCol(hid, listId), itemId), { ...patch }))
  }

  async deleteItems(hid: string, listId: string, itemIds: string[]) {
    const batch = writeBatch(this.db)
    itemIds.forEach((id) => batch.delete(doc(this.itemsCol(hid, listId), id)))
    inBackground(batch.commit())
  }
}
