import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { isSameDay, monthDays, monthYear, weekdayShort, weekOf } from '../logic/dates'
import { type DayIndicator, indicatorLabel } from '../logic/events'
import { dayKey } from '../logic/tasks'
import { DayDots } from './DayDots'

const HEAD = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/** Flecha de anterior o siguiente, con 44 px para el dedo. */
export function StepButton({ dir, label, onClick }: { dir: -1 | 1; label: string; onClick: () => void }) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight
  return (
    <button aria-label={label} onClick={onClick} className="grid size-11 place-items-center rounded-full text-muted active:bg-track">
      <Icon size={21} />
    </button>
  )
}

/** El calendario de la agenda: la semana y, al tocar el nombre del mes, el mes entero. */
export function CalendarCard({
  selected,
  onSelect,
  onStep,
  today,
  month,
  onToggleMonth,
  indicators,
}: {
  selected: Date
  onSelect: (d: Date) => void
  onStep: (dir: -1 | 1) => void
  today: Date
  /** true = mes entero; false = solo la semana. */
  month: boolean
  onToggleMonth: () => void
  /** Qué hay cada día, clave `yyyy-mm-dd`. */
  indicators: Record<string, DayIndicator>
}) {
  const days = month ? monthDays(selected) : weekOf(selected)
  const unit = month ? 'Mes' : 'Semana'
  return (
    <section className="rounded-card bg-white px-2.5 pt-2 pb-3 shadow-soft">
      <div className="flex items-center justify-between">
        <button
          onClick={onToggleMonth}
          aria-expanded={month}
          aria-label={`${monthYear(selected)}, ${month ? 'ver solo la semana' : 'ver el mes entero'}`}
          className="flex h-11 items-center gap-1.5 rounded-full px-2 text-[16px] font-semibold tracking-tight"
        >
          {monthYear(selected)}
          <ChevronDown size={19} strokeWidth={2.3} className={`text-sage transition-transform ${month ? 'rotate-180' : ''}`} />
        </button>
        <div className="flex items-center">
          {!isSameDay(selected, today) && (
            <button onClick={() => onSelect(today)} className="tap h-9 rounded-full bg-sage-100 px-3.5 text-[14px] font-semibold text-sage">
              Hoy
            </button>
          )}
          <StepButton dir={-1} label={`${unit} anterior`} onClick={() => onStep(-1)} />
          <StepButton dir={1} label={`${unit} siguiente`} onClick={() => onStep(1)} />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-x-1 gap-y-0.5">
        {month &&
          HEAD.map((h) => (
            <span key={h} aria-hidden="true" className="text-center text-[12px] leading-5 text-muted">
              {h}
            </span>
          ))}
        {days.map((d) => {
          const active = isSameDay(d, selected)
          const isToday = isSameDay(d, today)
          const outside = month && d.getMonth() !== selected.getMonth()
          const indicator = indicators[dayKey(d)]
          const extra = indicatorLabel(indicator)
          const label = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
          return (
            <button
              key={dayKey(d)}
              onClick={() => onSelect(d)}
              aria-pressed={active}
              aria-label={extra ? `${label}: ${extra}` : label}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-[1.125rem] ${month ? 'h-[46px]' : 'h-[78px]'} ${
                active ? 'bg-sage text-white' : isToday ? 'bg-sage-100' : outside ? 'text-muted' : ''
              }`}
            >
              {!month && <span className={`text-[12px] leading-[15px] ${active ? 'text-white/85' : 'text-muted'}`}>{weekdayShort(d)}</span>}
              <span className={month ? `text-[15px] leading-[18px] ${outside ? 'font-normal' : 'font-semibold'}` : 'text-[19px] leading-[23px] font-semibold'}>{d.getDate()}</span>
              <span className={outside && !active ? 'opacity-40' : ''}>
                <DayDots indicator={indicator} active={active} />
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
