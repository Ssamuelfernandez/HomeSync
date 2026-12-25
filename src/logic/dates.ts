const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export function greeting(now = new Date()): string {
  const h = now.getHours()
  if (h >= 6 && h < 14) return 'Buenos días'
  if (h >= 14 && h < 21) return 'Buenas tardes'
  return 'Buenas noches'
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** Los 7 días de la semana (lunes a domingo) que contiene `d`. */
export function weekOf(d: Date): Date[] {
  const day = startOfDay(d)
  const offset = (day.getDay() + 6) % 7 // lunes = 0
  const monday = new Date(day.getFullYear(), day.getMonth(), day.getDate() - offset)
  return Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

export function weekdayShort(d: Date): string {
  return WEEKDAYS_SHORT[d.getDay()]
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "Miércoles, 16 de diciembre" */
export function longDate(d: Date): string {
  return capitalize(new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(d))
}

/** "martes 15 dic", para poner junto al título de Hoy. */
export function shortDay(d: Date): string {
  const weekday = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(d)
  const month = new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d).replace('.', '')
  return `${weekday} ${d.getDate()} ${month}`
}

/** Título de un día en la agenda: "Hoy, martes 15", "Jueves 17" o "Martes 5 de enero" si es de otro mes. */
export function dayTitle(d: Date, now = new Date()): string {
  const weekday = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(d)
  if (isSameDay(d, now)) return `Hoy, ${weekday} ${d.getDate()}`
  const base = `${capitalize(weekday)} ${d.getDate()}`
  if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) return base
  return `${base} de ${new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(d)}`
}

/** "Diciembre 2026" */
export function monthYear(d: Date): string {
  const month = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(d)
  return `${capitalize(month)} ${d.getFullYear()}`
}

/** Las semanas (lunes a domingo) que cubren el mes de `d`. */
export function monthDays(d: Date): Date[] {
  const first = new Date(d.getFullYear(), d.getMonth(), 1)
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  const start = weekOf(first)[0]
  const end = weekOf(last)[6]
  const out: Date[] = []
  for (let cur = start; cur <= end; cur = addDays(cur, 1)) out.push(cur)
  return out
}
