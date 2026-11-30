import { listarEstablecimientos } from './api'
import type { EstablecimientoPagina } from './schemas'
import { useSolicitud } from './useSolicitud'
import type { ResultadoSolicitud } from './useSolicitud'

export function useEstablecimientos(
  pagina: number,
  tamanoPagina: number,
): ResultadoSolicitud<EstablecimientoPagina> {
  return useSolicitud(`establecimientos:${pagina}:${tamanoPagina}`, () =>
    listarEstablecimientos({ pagina, tamanoPagina }),
  )
}
