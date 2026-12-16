import { Sprout } from 'lucide-react'
import { ScopeToggle } from '../components/ScopeToggle'
import { Card } from '../components/ui'
import { Screen } from './AppLayout'

export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <Screen>
      <header className="pt-4">
        <h1 className="text-[28px] font-semibold tracking-tight">{title}</h1>
      </header>
      <div className="mt-5 flex justify-center">
        <ScopeToggle />
      </div>
      <Card className="mt-6 flex flex-col items-center px-6 py-10 text-center">
        <div className="mb-4 grid size-14 place-items-center rounded-full bg-sage-100 text-sage">
          <Sprout size={26} />
        </div>
        <p className="text-[16px] font-medium">Próximamente</p>
        <p className="mt-1 text-[14px] text-muted">{text}</p>
      </Card>
    </Screen>
  )
}
