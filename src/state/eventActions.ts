import { useToast } from '../components/Toast'
import type { CalendarEvent, EventInput } from '../data/types'
import { useActiveHousehold, useBackend } from './app'

/** Acciones sobre eventos compartidas por Hoy y Calendario. */
export function useEventActions() {
  const { events } = useBackend()
  const { household, me } = useActiveHousehold()
  const toast = useToast()
  const hid = household.id

  const save = (input: EventInput, ev?: CalendarEvent | null) => {
    if (ev) void events.updateEvent(hid, ev.id, input)
    else {
      void events.createEvent(hid, me.uid, input)
      toast('Evento apuntado')
    }
  }

  const remove = (ev: CalendarEvent) => {
    void events.deleteEvent(hid, ev.id)
    toast('Evento borrado')
  }

  return { save, remove }
}
