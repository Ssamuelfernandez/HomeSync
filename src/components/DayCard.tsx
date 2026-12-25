import { daySummary } from '../logic/agenda'

const R = 33
const LENGTH = 2 * Math.PI * R

/** Saludo de Hoy: cuánto queda y, en el anillo, cuántas tareas van hechas. */
export function DayCard({ greeting, pending, done, plans }: { greeting: string; pending: number; done: number; plans: number }) {
  const total = pending + done
  return (
    <section className="mt-4 flex items-center gap-4 rounded-[1.625rem] bg-sage p-5 text-white">
      <div className="min-w-0 flex-1">
        <p className="text-[21px] leading-[27px] font-semibold tracking-tight break-words">{greeting}</p>
        <p className="mt-1 text-[15px] leading-[21px] text-[#e3ebe2]">{daySummary(pending, done, plans)}</p>
      </div>
      {total > 0 && (
        <div role="img" aria-label={`${done} de ${total} tareas hechas`} className="relative size-19 shrink-0">
          <svg viewBox="0 0 76 76" fill="none" className="size-full -rotate-90">
            <circle cx="38" cy="38" r={R} stroke="#6f8473" strokeWidth="7" />
            {done > 0 && (
              <circle
                cx="38"
                cy="38"
                r={R}
                stroke="#f4efe8"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${(LENGTH * done) / total} ${LENGTH}`}
                className="transition-[stroke-dasharray] duration-300"
              />
            )}
          </svg>
          <span className="absolute inset-0 grid place-items-center text-[17px] font-bold">
            {done}/{total}
          </span>
        </div>
      )}
    </section>
  )
}
