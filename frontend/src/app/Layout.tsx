import { useEffect, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'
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

// Ancho y padding escalonados. Header y main comparten este contenedor
// para que siempre queden alineados.
const CONTENEDOR =
  'mx-auto w-full px-4 sm:px-6 md:max-w-4xl lg:max-w-6xl lg:px-8 xl:max-w-7xl 2xl:max-w-[1600px] min-[1920px]:max-w-[1800px] 2xl:px-10'

function Contenedor({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}): ReactElement {
  return <div className={`${CONTENEDOR} ${className}`}>{children}</div>
}

export function Marca(): ReactElement {
  return (
    <a
      href="#/"
      className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20"
      aria-label="Sentinel, ir al inicio"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-soft transition group-hover:bg-brand-700">
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-ink">
        Sentinel
      </span>
    </a>
  )
}

function IconoMenu({ abierto }: { abierto: boolean }): ReactElement {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      {abierto ? (
        <path d="M6 6l12 12M18 6L6 18" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" />
      )}
    </svg>
  )
}

export function Layout({ children }: { children: ReactNode }): ReactElement {
  const { estado, usuario, logout } = useAuth()
  const [actual, setActual] = useState(rutaActual)
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    const onHash = () => {
      setActual(rutaActual())
      setMenuAbierto(false) // cierra el menú móvil al navegar
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (estado !== 'autenticado') {
    return <main className="min-h-screen">{children}</main>
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/85 backdrop-blur-xl print:hidden">
        <Contenedor className="flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-8">
            <Marca />

            {/* Navegación en línea: md en adelante */}
            <nav className="hidden items-center gap-x-6 md:flex" aria-label="Principal">
              {enlaces.map((e) => {
                const activo = esActivo(e.ruta, actual)
                return (
                  <a
                    key={e.href}
                    href={e.href}
                    aria-current={activo ? 'page' : undefined}
                    className={`relative flex h-16 items-center text-sm font-medium transition-colors ${
                      activo
                        ? 'text-brand-700 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-600'
                        : 'text-ink-soft hover:text-brand-700'
                    }`}
                  >
                    {e.texto}
                  </a>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* En md el bloque se compacta (solo nombre de usuario);
                desde lg se muestra empresa + usuario */}
            <div className="hidden min-w-0 text-right sm:block">
              <p className="hidden truncate text-xs font-medium text-ink-soft lg:block">
                {usuario?.empresa.nombre}
              </p>
              <p className="max-w-[10rem] truncate text-sm font-semibold text-ink sm:max-w-[14rem] lg:max-w-none">
                {usuario?.nombre}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20"
            >
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sm:hidden">Salir</span>
            </button>

            {/* Botón de menú: solo por debajo de md */}
            <button
              type="button"
              onClick={() => setMenuAbierto((v) => !v)}
              aria-expanded={menuAbierto}
              aria-controls="menu-movil"
              aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
              className="rounded-xl border border-line bg-white p-2 text-ink-soft transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20 md:hidden"
            >
              <IconoMenu abierto={menuAbierto} />
            </button>
          </div>
        </Contenedor>

        {/* Panel desplegable móvil */}
        {menuAbierto && (
          <nav
            id="menu-movil"
            aria-label="Principal"
            className="border-t border-line/80 bg-white/95 backdrop-blur-xl md:hidden"
          >
            <Contenedor className="flex flex-col py-3">
              {usuario && (
                <p className="px-3 pb-2 text-xs font-medium text-ink-soft">
                  {usuario.empresa.nombre}
                </p>
              )}
              {enlaces.map((e) => (
                <a
                  key={e.href}
                  href={e.href}
                  aria-current={esActivo(e.ruta, actual) ? 'page' : undefined}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    esActivo(e.ruta, actual)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-soft hover:bg-brand-50/60 hover:text-brand-700'
                  }`}
                >
                  {e.texto}
                </a>
              ))}
            </Contenedor>
          </nav>
        )}
      </header>

      <main>
        <Contenedor className="py-5 sm:py-7 lg:py-9">{children}</Contenedor>
      </main>
    </div>
  )
}
