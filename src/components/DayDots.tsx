import type { DayIndicator } from '../logic/events'

/**
 * Indicadores de un día: un punto por evento con el color de su persona
 * y un aro verde si hay tareas pendientes. Si no cabe todo, un "+".
 */
export function DayDots({ indicator, active, max = 3 }: { indicator?: DayIndicator; active?: boolean; max?: number }) {
  if (!indicator) return <span className="h-2" />
  const { colors, tasks } = indicator
  const room = tasks ? max - 1 : max
  const shown = colors.slice(0, room)
  const more = colors.length > room
  return (
    <span className="flex h-2 items-center gap-[3px]">
      {shown.map((c, i) => (
        <span key={i} className={`size-[7px] rounded-full ${active ? 'ring-1 ring-white/50' : 'ring-1 ring-ink/10'}`} style={{ backgroundColor: c }} />
      ))}
      {tasks > 0 && <span className={`size-[7px] rounded-full border-[1.5px] ${active ? 'border-sage-300' : 'border-sage'}`} />}
      {more && <span className={`text-[9px] leading-none font-semibold ${active ? 'text-white/70' : 'text-muted'}`}>+</span>}
    </span>
  )
}
