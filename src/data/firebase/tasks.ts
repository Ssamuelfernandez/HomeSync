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
import type { TaskRepository } from '../ports'
import type { Task, TaskInput, TaskState } from '../types'
import { getDb, inBackground, toDate, toDateOrNull, watchMerged } from './app'

function toTask(id: string, d: DocumentData): Task {
  return {
    id,
    title: d.title,
    scope: d.scope,
    ownerId: d.ownerId,
    createdAt: toDate(d.createdAt),
    assignee: d.assignee ?? null,
    due: d.due ?? null,
    repeat: d.repeat ?? null,
    rotation: d.rotation ?? null,
    done: d.done === true,
    doneAt: toDateOrNull(d.doneAt),
    doneBy: d.doneBy ?? null,
    lastDoneAt: toDateOrNull(d.lastDoneAt),
    lastDoneBy: d.lastDoneBy ?? null,
  }
}

export class FirestoreTaskRepository implements TaskRepository {
  private db: Firestore = getDb()

  private col = (hid: string) => collection(this.db, 'households', hid, 'tasks')

  watchTasks(hid: string, uid: string, cb: (t: Task[]) => void) {
    const col = this.col(hid)
    return watchMerged(
      [query(col, where('scope', '==', 'household')), query(col, where('scope', '==', 'personal'), where('ownerId', '==', uid))],
      toTask,
      cb,
    )
  }

  async createTask(hid: string, uid: string, input: TaskInput) {
    const ref = doc(this.col(hid))
    // Sin await: con mala conexión la tarea aparece al momento y se sube después.
    inBackground(setDoc(ref, {
      title: input.title.trim(),
      scope: input.scope,
      ownerId: uid,
      createdAt: serverTimestamp(),
      assignee: input.assignee,
      due: input.due,
      repeat: input.repeat,
      rotation: input.rotation,
      done: false,
      doneAt: null,
      doneBy: null,
      lastDoneAt: null,
      lastDoneBy: null,
    }))
    return ref.id
  }

  async updateTask(hid: string, taskId: string, patch: Partial<TaskInput & TaskState>) {
    inBackground(updateDoc(doc(this.col(hid), taskId), { ...patch }))
  }

  async deleteTask(hid: string, taskId: string) {
    inBackground(deleteDoc(doc(this.col(hid), taskId)))
  }
}
