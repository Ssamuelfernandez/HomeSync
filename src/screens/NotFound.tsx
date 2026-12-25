import { useNavigate } from 'react-router'
import { Logo } from '../components/Logo'
import { Button } from '../components/ui'
import { Screen } from './AppLayout'

export function NotFound() {
  const navigate = useNavigate()
  return (
    <Screen>
      <div className="flex flex-col items-center px-4 pt-24 text-center">
        <Logo size={72} />
        <h1 className="mt-6 text-[24px] font-bold tracking-tight">Esta página no existe</h1>
        <p className="mt-2 text-[16px] text-muted">Puede que el enlace esté mal o que ya se haya borrado.</p>
        <Button className="mt-6" onClick={() => navigate('/', { replace: true })}>
          Ir a Hoy
        </Button>
      </div>
    </Screen>
  )
}
