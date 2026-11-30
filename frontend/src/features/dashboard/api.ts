import { request } from '@/shared/api/request'
import { alertasResponseSchema, dashboardResumenSchema } from './schemas'
import type { AlertasResponse, DashboardResumen } from './schemas'

export function obtenerResumenDashboard(): Promise<DashboardResumen> {
  return request<DashboardResumen>(
    { url: '/dashboard/resumen', method: 'GET' },
    dashboardResumenSchema,
  )
}

export function listarAlertas(): Promise<AlertasResponse> {
  return request<AlertasResponse>({ url: '/alertas', method: 'GET' }, alertasResponseSchema)
}

export function urlExpediente(productoId: string): string {
  return `/productos/${productoId}/expediente`
}