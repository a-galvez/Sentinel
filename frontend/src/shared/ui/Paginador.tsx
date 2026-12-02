import type { ReactElement } from 'react'
import { Button } from '@/shared/ui/Button'

type Props = {
  pagina: number
  tamanoPagina: number
  total: number
  onCambiarPagina: (pagina: number) => void
}

// Paginador genérico: solo números, no sabe de qué es la lista.
export function Paginador({
  pagina,
  tamanoPagina,
  total,
  onCambiarPagina,
}: Props): ReactElement | null {
  if (total === 0) return null

  const totalPaginas = Math.max(1, Math.ceil(total / tamanoPagina))
  const desde = (pagina - 1) * tamanoPagina + 1
  const hasta = Math.min(pagina * tamanoPagina, total)

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft"
    >
      <p className="tabular-nums">
        Mostrando {desde}–{hasta} de {total}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-2"
          onClick={() => onCambiarPagina(pagina - 1)}
          disabled={pagina <= 1}
        >
          Anterior
        </Button>
        <span className="px-1 text-ink-soft tabular-nums">
          Página {pagina} de {totalPaginas}
        </span>
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-2"
          onClick={() => onCambiarPagina(pagina + 1)}
          disabled={pagina >= totalPaginas}
        >
          Siguiente
        </Button>
      </div>
    </nav>
  )
}
