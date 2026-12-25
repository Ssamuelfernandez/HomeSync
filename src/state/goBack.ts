import { useLocation, useNavigate } from 'react-router'

/** Vuelve a la pantalla de la que se venía; si se entró directamente por el enlace, va a `fallback`. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  const { key } = useLocation()
  return () => (key === 'default' ? navigate(fallback, { replace: true }) : navigate(-1))
}
