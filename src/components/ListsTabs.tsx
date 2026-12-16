import { ShoppingBasket, StickyNote } from 'lucide-react'
import { PillTabs } from './PillTabs'

/** Pestañas de la sección Listas: la compra y las notas rápidas. */
export function ListsTabs() {
  return (
    <PillTabs
      tabs={[
        { to: '/listas', label: 'Compra', Icon: ShoppingBasket },
        { to: '/listas/notas', label: 'Notas', Icon: StickyNote },
      ]}
    />
  )
}
