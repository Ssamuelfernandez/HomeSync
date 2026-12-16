import { isSameDay, weekdayShort, weekOf } from '../logic/dates'
import { dayKey } from '../logic/tasks'

/**
 * Tira de días de la semana en píldoras. Las píldoras son algo más altas
 * para mostrar indicadores (puntos o recuentos) en fases siguientes.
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
  /** Número de cosas por día, clave `yyyy-mm-dd`. */
  indicators?: Record<string, number>
}) {
  const days = weekOf(selected)
  return (
    <div className="flex items-center gap-1.5">
      {days.map((d) => {
        const active = isSameDay(d, selected)
        const isToday = isSameDay(d, today)
        const count = indicators[dayKey(d)] ?? 0
        return (
          <button
            key={d.toISOString()}
            onClick={() => onSelect(d)}
            aria-pressed={active}
            aria-label={d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}
            className={`flex h-[76px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition-colors ${
              active ? 'bg-ink text-white' : 'bg-white text-ink shadow-soft'
            }`}
          >
            <span className={`text-[11px] ${active ? 'text-white/70' : 'text-muted'}`}>{weekdayShort(d)}</span>
            <span className="text-[18px] font-semibold leading-tight">{d.getDate()}</span>
            <span className="flex h-2 items-center gap-0.5">
              {count > 0
                ? Array.from({ length: Math.min(count, 3) }, (_, i) => (
                    <span key={i} className={`size-1 rounded-full ${active ? 'bg-sage-300' : 'bg-sage'}`} />
                  ))
                : isToday && !active && <span className="size-1 rounded-full bg-sand" />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
