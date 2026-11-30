import { request } from '@/shared/api/request'
import { documentoSchema } from './schemas'
import type { Documento, DocumentoOrigen, EmisionForm } from './schemas'

export type VerificacionRequest = {
  tieneDocumento: boolean
  numero?: string
  fechaEmision?: string
}

export function urlDocumento(origen: DocumentoOrigen, id: string): string {
  return origen === 'registro'
    ? `/productos/${id}/registro`
    : `/establecimientos/${id}/licencia`
}

export function registrarEmision(
  origen: DocumentoOrigen,
  id: string,
  datos: EmisionForm,
): Promise<Documento> {
  return request<Documento>(
    { url: urlDocumento(origen, id), method: 'PATCH', data: datos },
    documentoSchema,
  )
}

export function verificarDocumento(
  origen: DocumentoOrigen,
  id: string,
  datos: VerificacionRequest,
): Promise<Documento> {
  return request<Documento>(
    {
      url: `${urlDocumento(origen, id)}/verificacion`,
      method: 'POST',
      data: datos,
    },
    documentoSchema,
  )
}

export function darDeBajaDocumento(
  origen: DocumentoOrigen,
  id: string,
): Promise<void> {
  return request<void>({ url: urlDocumento(origen, id), method: 'DELETE' })
}
