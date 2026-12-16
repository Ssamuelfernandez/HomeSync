import { indicatorLabel, type DayIndicator } from '../logic/events'
import { isSameDay, monthDays } from '../logic/dates'
import { dayKey } from '../logic/tasks'
import { DayDots } from './DayDots'

const HEAD = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/** Vista de mes compacta con los mismos indicadores que las píldoras. */
export function MonthGrid({
  selected,
  onSelect,
  today,
  indicators = {},
}: {
  selected: Date
  onSelect: (d: Date) => void
  today: Date
  indicators?: Record<string, DayIndicator>
}) {
  const days = monthDays(selected)
  return (
    <div className="rounded-card bg-white p-3 shadow-soft">
      <div className="grid grid-cols-7 pb-1 text-center text-[11px] font-medium text-muted">
        {HEAD.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((d) => {
          const active = isSameDay(d, selected)
          const isToday = isSameDay(d, today)
          const outside = d.getMonth() !== selected.getMonth()
          const ind = indicators[dayKey(d)]
          const extra = indicatorLabel(ind)
          return (
            <button
              key={d.toISOString()}
              onClick={() => onSelect(d)}
              aria-pressed={active}
              aria-label={d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + (extra ? `: ${extra}` : '')}
              className={`mx-auto flex h-12 w-11 flex-col items-center justify-center gap-1 rounded-2xl transition-colors ${
                active ? 'bg-ink text-white' : isToday ? 'bg-sage-100' : ''
              } ${outside && !active ? 'opacity-35' : ''}`}
            >
              <span className="text-[15px] leading-none font-medium">{d.getDate()}</span>
              <DayDots indicator={ind} active={active} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
