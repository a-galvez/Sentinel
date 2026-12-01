import { listarEstablecimientos } from './api'
import type { EstablecimientoPagina } from './schemas'
import { useSolicitud } from './useSolicitud'
import type { ResultadoSolicitud } from './useSolicitud'

export function useEstablecimientos(
  pagina: number,
  tamanoPagina: number,
  filtros?: { q?: string; estado?: string },
): ResultadoSolicitud<EstablecimientoPagina> {
  const q = filtros?.q ?? ''
  const estado = filtros?.estado ?? ''
  return useSolicitud(
    `establecimientos:${pagina}:${tamanoPagina}:${q}:${estado}`,
    () => listarEstablecimientos({ pagina, tamanoPagina, q, estado }),
  )
}
