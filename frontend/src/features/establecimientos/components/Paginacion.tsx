import type { ReactElement } from 'react'
import { Button } from '@/shared/ui/Button'

type Props = {
  pagina: number
  tamanoPagina: number
  total: number
  onCambiar: (pagina: number) => void
}

export function Paginacion({
  pagina,
  tamanoPagina,
  total,
  onCambiar,
}: Props): ReactElement {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanoPagina))
  const desde = total === 0 ? 0 : (pagina - 1) * tamanoPagina + 1
  const hasta = Math.min(pagina * tamanoPagina, total)
  const sinPaginas = totalPaginas <= 1

  return (
    <nav
      aria-label="Paginación de establecimientos"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-ink-soft">
        {total === 0 ? 'Sin resultados' : `Mostrando ${desde}–${hasta} de ${total}`}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-2"
          onClick={() => onCambiar(pagina - 1)}
          disabled={sinPaginas || pagina <= 1}
        >
          Anterior
        </Button>
        <span className="px-1 text-sm text-ink-soft" aria-live="polite">
          Página {pagina} de {totalPaginas}
        </span>
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-2"
          onClick={() => onCambiar(pagina + 1)}
          disabled={sinPaginas || pagina >= totalPaginas}
        >
          Siguiente
        </Button>
      </div>
    </nav>
  )
}
