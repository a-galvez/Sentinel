import { api } from '@/shared/api/http'
import { request } from '@/shared/api/request'
import type { DocumentoOrigen } from './DocumentoPanel'
import type { EstadoRequisitoChecklist } from './schemas'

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

export function registrarEmision(
  origen: DocumentoOrigen,
  id: string,
  datos: { numero: string; fechaEmision: string },
): Promise<void> {
  return request<void>({
    url: origen === 'registro' ? `/productos/${id}/registro` : `/establecimientos/${id}/licencia`,
    method: 'PATCH',
    data: datos,
  })
}
