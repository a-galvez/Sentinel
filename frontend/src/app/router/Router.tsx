import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Spinner } from '@/shared/ui/Spinner'
import { NotFoundPage } from '../pages/NotFoundPage'
import { matchRoute } from './matchRoute'
import { navigate } from './types'
import type { AppRoute } from './types'

function rutaActual(): string {
  const hash = window.location.hash.replace(/^#/, '')
  return hash || '/'
}

export function Router({ routes }: { routes: AppRoute[] }): ReactElement {
  const [path, setPath] = useState(rutaActual)
  const { estado } = useAuth()

  useEffect(() => {
    const onHash = () => setPath(rutaActual())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const coincidencia = routes
    .map((r) => ({ ruta: r, params: matchRoute(r.path, path) }))
    .find((m) => m.params !== null)

  const protegida = coincidencia?.ruta.protegida === true

  // Solo redirige cuando la sesión ya se resolvió como anónima.
  useEffect(() => {
    if (protegida && estado === 'anonimo') {
      navigate('/login')
    }
  }, [protegida, estado])

  if (!coincidencia) {
    return <NotFoundPage />
  }

  if (protegida && estado !== 'autenticado') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return coincidencia.ruta.element(coincidencia.params ?? {})
}
