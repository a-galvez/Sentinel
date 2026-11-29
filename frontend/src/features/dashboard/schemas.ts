import { z } from 'zod'

const entero = z.number().int()
// El backend serializa como `null` el id que no corresponde al tipo de alerta.
const fechaIsoSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD.')

export const totalesPorEstadoSchema = z.looseObject({
  noVerificado: entero,
  enTramite: entero,
  vigente: entero,
  porVencer: entero,
  vencido: entero,
})

export const dashboardResumenSchema = z.looseObject({
  fechaReferencia: z.string(),
  productos: totalesPorEstadoSchema,
  licencias: totalesPorEstadoSchema,
})

export const alertaSchema = z.looseObject({
  tipo: z.enum(['Producto', 'Licencia']),
  productoId: z.uuid().nullish(),
  establecimientoId: z.uuid().nullish(),
  nombre: z.string(),
  numero: z.string(),
  fechaVencimiento: fechaIsoSchema,
  diasParaVencer: z.number().int(),
  estado: z.enum(['PorVencer', 'Vencido']),
})

export const alertasResponseSchema = z.looseObject({
  fechaReferencia: fechaIsoSchema,
  total: z.number().int(),
  vencidos: z.array(alertaSchema),
  hasta30Dias: z.array(alertaSchema),
  de31A60Dias: z.array(alertaSchema), 
  de61A90Dias: z.array(alertaSchema),
})

export type TotalesPorEstado = z.infer<typeof totalesPorEstadoSchema>
export type DashboardResumen = z.infer<typeof dashboardResumenSchema>
export type Alerta = z.infer<typeof alertaSchema>
export type AlertasResponse = z.infer<typeof alertasResponseSchema>