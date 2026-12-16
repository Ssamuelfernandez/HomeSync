import { indicatorLabel, type DayIndicator } from '../logic/events'
import { isSameDay, weekdayShort, weekOf } from '../logic/dates'
import { dayKey } from '../logic/tasks'
import { DayDots } from './DayDots'

/**
 * Tira de días de la semana en píldoras grandes, con indicadores:
 * puntos de color por evento y un aro si hay tareas.
 */
export function DayStrip({
  selected,
  onSelect,
  today,
  indicators = {},
}: {
  selected: Date
  onSelect: (d: Date) => void
  today: Date
  /** Indicadores por día, clave `yyyy-mm-dd`. */
  indicators?: Record<string, DayIndicator>
}) {
  const days = weekOf(selected)
  return (
    <div className="flex items-center gap-1.5">
      {days.map((d) => {
        const active = isSameDay(d, selected)
        const isToday = isSameDay(d, today)
        const ind = indicators[dayKey(d)]
        const extra = indicatorLabel(ind)
        return (
          <button
            key={d.toISOString()}
            onClick={() => onSelect(d)}
            aria-pressed={active}
            aria-label={d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' }) + (extra ? `: ${extra}` : '')}
            className={`flex h-[88px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full transition-colors ${
              active ? 'bg-ink text-white' : isToday ? 'bg-white text-ink shadow-soft ring-1 ring-sage-300' : 'bg-white text-ink shadow-soft'
            }`}
          >
            <span className={`text-[11px] ${active ? 'text-white/70' : 'text-muted'}`}>{weekdayShort(d)}</span>
            <span className="text-[19px] font-semibold leading-tight">{d.getDate()}</span>
            <DayDots indicator={ind} active={active} />
          </button>
        )
      })}
    </div>
  )
}
