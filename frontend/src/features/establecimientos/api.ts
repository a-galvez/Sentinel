import { request } from '@/shared/api/request'
import {
  establecimientoCreadoResponseSchema,
  establecimientoDetalleSchema,
  establecimientoPaginaSchema,
  tiposEstablecimientoSchema,
} from './schemas'
import type {
  CrearEstablecimientoForm,
  EstablecimientoCreadoResponse,
  EstablecimientoDetalle,
  EstablecimientoPagina,
  TipoEstablecimiento,
} from './schemas'

export const URL_TIPOS_ESTABLECIMIENTO = '/catalogos/tipos-establecimiento'

export type ListarEstablecimientosParams = {
  pagina: number
  tamanoPagina: number
  q?: string
  estado?: string
}

export function listarEstablecimientos({
  pagina,
  tamanoPagina,
  q,
  estado,
}: ListarEstablecimientosParams): Promise<EstablecimientoPagina> {
  return request<EstablecimientoPagina>(
    {
      url: '/establecimientos',
      method: 'GET',
      params: { pagina, tamanoPagina, q: q || undefined, estado: estado || undefined },
    },
    establecimientoPaginaSchema,
  )
}

export function urlEstablecimiento(id: string): string {
  return `/establecimientos/${encodeURIComponent(id)}`
}

export function obtenerEstablecimiento(
  id: string,
): Promise<EstablecimientoDetalle> {
  return request<EstablecimientoDetalle>(
    { url: urlEstablecimiento(id), method: 'GET' },
    establecimientoDetalleSchema,
  )
}

export type CrearEstablecimientoPayload = {
  nombre: string
  tipoEstablecimientoId: number
  ubicacion: string
}

export function crearEstablecimiento(
  data: CrearEstablecimientoForm,
): Promise<EstablecimientoCreadoResponse> {
  const payload: CrearEstablecimientoPayload = {
    nombre: data.nombre,
    tipoEstablecimientoId: Number(data.tipoEstablecimientoId),
    ubicacion: data.ubicacion,
  }

  return request<EstablecimientoCreadoResponse>(
    { url: '/establecimientos', method: 'POST', data: payload },
    establecimientoCreadoResponseSchema,
  )
}

export function darDeBajaEstablecimiento(id: string): Promise<void> {
  return request<void>({ url: urlEstablecimiento(id), method: 'DELETE' })
}

export function listarTiposEstablecimiento(): Promise<TipoEstablecimiento[]> {
  return request<TipoEstablecimiento[]>(
    { url: URL_TIPOS_ESTABLECIMIENTO, method: 'GET' },
    tiposEstablecimientoSchema,
  )
}
