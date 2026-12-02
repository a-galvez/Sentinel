import { useState } from 'react'
import type { ReactElement } from 'react'
import { ApiError } from '@/shared/api/errors'
import { Button } from '@/shared/ui/Button'
import { darDeBajaEstablecimiento } from '../api'

type Props = {
  id: string
  nombre: string
  onCancelar: () => void
  onEliminado: () => void
}

export function ConfirmarBaja({
  id,
  nombre,
  onCancelar,
  onEliminado,
}: Props): ReactElement {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirmar(): Promise<void> {
    setEnviando(true)
    setError(null)

    try {
      await darDeBajaEstablecimiento(id)
      onEliminado()
    } catch (err) {
      setEnviando(false)
      if (err instanceof ApiError) {
        setError(
          err.status === 404
            ? 'El establecimiento ya no existe o fue dado de baja.'
            : err.message,
        )
      } else {
        setError('No se pudo conectar con el servidor.')
      }
    }
  }

  return (
    <section
      aria-labelledby="confirmar-baja-titulo"
      className="flex flex-col gap-3 rounded-2xl border border-red-200 border-l-4 border-l-red-400 bg-red-50/50 p-5"
    >
      <h2
        id="confirmar-baja-titulo"
        className="font-display text-base font-semibold tracking-tight text-ink"
      >
        ¿Dar de baja “{nombre}”?
      </h2>

      <p className="text-sm leading-6 text-ink-soft">
        También se darán de baja su licencia y su checklist. Los datos no se borran,
        pero dejará de aparecer en listas, alertas y dashboard.
      </p>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancelar}
          disabled={enviando}
          autoFocus
        >
          Cancelar
        </Button>
        <Button
          type="button"
          variant="danger"
          onClick={() => void confirmar()}
          disabled={enviando}
        >
          {enviando ? 'Dando de baja…' : 'Sí, dar de baja'}
        </Button>
      </div>
    </section>
  )
}
