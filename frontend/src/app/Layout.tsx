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
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    const onHash = () => {
      setActual(rutaActual())
      setMenuAbierto(false) // cierra el menú móvil al navegar
    }
    const onHash = () => {
      setActual(rutaActual())
      setMenuAbierto(false) // cierra el menú móvil al navegar
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (estado !== 'autenticado') {
    return (
      <main className={`${CONTENEDOR} py-6 md:max-w-2xl lg:max-w-3xl`}>{children}</main>
    )
    return (
      <main className={`${CONTENEDOR} py-6 md:max-w-2xl lg:max-w-3xl`}>{children}</main>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <Contenedor className="flex items-center justify-between gap-3 py-3">
          {/* Navegación en línea: md en adelante */}
          <nav className="hidden items-center gap-x-5 md:flex" aria-label="Principal">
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

          {/* Botón de menú: solo por debajo de md */}
          <button
            type="button"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            className="rounded-md border border-slate-300 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            <IconoMenu abierto={menuAbierto} />
          </button>

          <div className="flex items-center gap-3">
            {/* En md el bloque se compacta (solo nombre de usuario);
                desde lg se muestra empresa + usuario */}
            <div className="min-w-0 text-right">
              <p className="hidden truncate text-xs font-medium text-slate-500 lg:block">
                {usuario?.empresa.nombre}
              </p>
              <p className="max-w-[10rem] truncate text-sm font-semibold text-slate-800 sm:max-w-[14rem] lg:max-w-none">
                {usuario?.nombre}
              </p>

          {/* Botón de menú: solo por debajo de md */}
          <button
            type="button"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            className="rounded-md border border-slate-300 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            <IconoMenu abierto={menuAbierto} />
          </button>

          <div className="flex items-center gap-3">
            {/* En md el bloque se compacta (solo nombre de usuario);
                desde lg se muestra empresa + usuario */}
            <div className="min-w-0 text-right">
              <p className="hidden truncate text-xs font-medium text-slate-500 lg:block">
                {usuario?.empresa.nombre}
              </p>
              <p className="max-w-[10rem] truncate text-sm font-semibold text-slate-800 sm:max-w-[14rem] lg:max-w-none">
                {usuario?.nombre}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sm:hidden">Salir</span>
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sm:hidden">Salir</span>
            </button>
          </div>
        </Contenedor>

        {/* Panel desplegable móvil */}
        {menuAbierto && (
          <nav
            id="menu-movil"
            aria-label="Principal"
            className="border-t border-slate-200 bg-white md:hidden"
          >
            <Contenedor className="flex flex-col py-2">
              {usuario && (
                <p className="px-1 pb-2 text-xs font-medium text-slate-500">
                  {usuario.empresa.nombre}
                </p>
              )}
              {enlaces.map((e) => (
                <a
                  key={e.href}
                  href={e.href}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    esActivo(e.ruta, actual)
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {e.texto}
                </a>
              ))}
            </Contenedor>
          </nav>
        )}
        </Contenedor>

        {/* Panel desplegable móvil */}
        {menuAbierto && (
          <nav
            id="menu-movil"
            aria-label="Principal"
            className="border-t border-slate-200 bg-white md:hidden"
          >
            <Contenedor className="flex flex-col py-2">
              {usuario && (
                <p className="px-1 pb-2 text-xs font-medium text-slate-500">
                  {usuario.empresa.nombre}
                </p>
              )}
              {enlaces.map((e) => (
                <a
                  key={e.href}
                  href={e.href}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    esActivo(e.ruta, actual)
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100'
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
        <Contenedor className="py-4 sm:py-6 lg:py-8">{children}</Contenedor>
      </main>

      <main>
        <Contenedor className="py-4 sm:py-6 lg:py-8">{children}</Contenedor>
      </main>
    </div>
  )
}