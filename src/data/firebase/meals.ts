import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import type { MealRepository } from '../ports'
import type { Meal, MealInput, MealSlot } from '../types'
import { mealId } from '../../logic/meals'
import { getDb, inBackground } from './app'

function toMeal(id: string, d: DocumentData): Meal {
  return {
    id,
    date: d.date,
    slot: d.slot,
    dish: d.dish,
    ingredients: Array.isArray(d.ingredients) ? d.ingredients : [],
    cook: d.cook ?? null,
    updatedBy: d.updatedBy,
  }
}

export class FirestoreMealRepository implements MealRepository {
  private db: Firestore = getDb()

  private col = (hid: string) => collection(this.db, 'households', hid, 'meals')

  watchMeals(hid: string, from: string, to: string, cb: (m: Meal[]) => void) {
    const q = query(this.col(hid), where('date', '>=', from), where('date', '<=', to))
    return onSnapshot(
      q,
      (snap) => cb(snap.docs.map((d) => toMeal(d.id, d.data()))),
      () => cb([]),
    )
  }

  async setMeal(hid: string, uid: string, input: MealInput) {
    // El id es el día y el momento: dos personas que editan la misma comida no crean dos.
    inBackground(
      setDoc(doc(this.col(hid), mealId(input.date, input.slot)), {
        ...input,
        dish: input.dish.trim(),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      }),
    )
  }

  async deleteMeal(hid: string, date: string, slot: MealSlot) {
    inBackground(deleteDoc(doc(this.col(hid), mealId(date, slot))))
  }
}
