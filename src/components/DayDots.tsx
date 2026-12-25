import type { DayIndicator } from '../logic/events'

/** Puntos de un día: azules por cada plan y uno verde si hay tareas. Como mucho, tres. */
export function DayDots({ indicator, active }: { indicator?: DayIndicator; active: boolean }) {
  const { events = 0, tasks = 0 } = indicator ?? {}
  const plans = Math.min(events, tasks ? 2 : 3)
  return (
    <span className="flex h-[7px] items-center gap-1">
      {tasks > 0 && <span className={`size-[7px] rounded-full ${active ? 'bg-[#d6e8d4]' : 'bg-[#6e9274]'}`} />}
      {Array.from({ length: plans }, (_, i) => (
        <span key={i} className={`size-[7px] rounded-full ${active ? 'bg-[#bfd6ee]' : 'bg-[#6f93b8]'}`} />
      ))}
    </span>
  )
}
