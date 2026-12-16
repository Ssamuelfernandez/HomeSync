import { CalendarDays, UtensilsCrossed } from 'lucide-react'
import { PillTabs } from './PillTabs'

/** Pestañas de la sección Calendario: la agenda y el menú semanal. */
export function CalendarTabs() {
  return (
    <PillTabs
      tabs={[
        { to: '/calendario', label: 'Agenda', Icon: CalendarDays },
        { to: '/calendario/menu', label: 'Menú', Icon: UtensilsCrossed },
      ]}
    />
  )
}
