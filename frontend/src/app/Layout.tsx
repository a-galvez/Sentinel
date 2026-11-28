import { useEffect, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { useAuth } from '@/features/auth/useAuth'

const enlaces = [
  { href: '#/', ruta: '/', texto: 'Dashboard' },
  { href: '#/productos', ruta: '/productos', texto: 'Productos' },
  { href: '#/establecimientos', ruta: '/establecimientos', texto: 'Establecimientos' },
]

function rutaActual(): string {
  const hash = window.location.hash.replace(/^#/, '')
  return hash || '/'
}

function esActivo(ruta: string, actual: string): boolean {
  if (ruta === '/') return actual === '/'
  return actual === ruta || actual.startsWith(`${ruta}/`)
}

export function Layout({ children }: { children: ReactNode }): ReactElement {
  const { estado, usuario, logout } = useAuth()
  const [actual, setActual] = useState(rutaActual)

  useEffect(() => {
    const onHash = () => setActual(rutaActual())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (estado !== 'autenticado') {
    return <main className="mx-auto max-w-5xl p-6">{children}</main>
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {enlaces.map((e) => (
              <a
                key={e.href}
                href={e.href}
                className={`text-sm font-medium ${
                  esActivo(e.ruta, actual)
                    ? 'text-teal-700 underline decoration-2 underline-offset-4'
                    : 'text-slate-600 hover:text-teal-700'
                }`}
              >
                {e.texto}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-medium text-slate-500">{usuario?.empresa.nombre}</p>
              <p className="text-sm font-semibold text-slate-800">{usuario?.nombre}</p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4 sm:p-6">{children}</main>
    </div>
  )
}
