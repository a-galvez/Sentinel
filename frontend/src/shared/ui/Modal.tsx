import { useEffect, useId } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { X } from 'lucide-react'

type Props = {
  abierto: boolean
  titulo: string
  onCerrar: () => void
  children: ReactNode
}

// Modal genérico: control de apertura y cierre, sin lógica de negocio.
export function Modal({ abierto, titulo, onCerrar, children }: Props): ReactElement | null {
  const tituloId = useId()

  useEffect(() => {
    if (!abierto) return

    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onCerrar()
    }

    document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  }, [abierto, onCerrar])

  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/35 backdrop-blur-sm"
        onClick={onCerrar}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="relative w-full max-w-lg rounded-3xl border border-line bg-white p-6 shadow-card"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2
            id={tituloId}
            className="font-display text-lg font-semibold tracking-tight text-ink"
          >
            {titulo}
          </h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-ink-soft transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
