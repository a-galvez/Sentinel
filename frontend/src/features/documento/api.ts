import { api } from '@/shared/api/http'
import { request } from '@/shared/api/request'
import { documentoSchema } from './schemas'
import type {
  Documento,
  DocumentoOrigen,
  EmisionForm,
  EstadoRequisitoChecklist,
} from './schemas'

export type VerificacionRequest = {
  tieneDocumento: boolean
  numero?: string
  fechaEmision?: string
}

export function urlChecklist(origen: DocumentoOrigen, id: string): string {
  return origen === 'registro'
    ? `/productos/${id}/registro/checklist`
    : `/establecimientos/${id}/licencia/checklist`
}

// shortcut: el backend expone el PATCH en /api/checklists/{id} (sin /v1 y sin
// /checklist-requisitos como dice el OpenAPI). Volver a URL relativa cuando lo alineen.
const raizApi = (api.defaults.baseURL ?? '').replace(/\/v1\/?$/, '')

export function actualizarRequisito(
  checklistRequisitoId: string,
  estado: EstadoRequisitoChecklist,
): Promise<void> {
  return request<void>({
    url: `${raizApi}/checklists/${checklistRequisitoId}`,
    method: 'PATCH',
    data: { estado },
  })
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
