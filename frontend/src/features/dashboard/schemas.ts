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

// --- Expediente (H9) ---
// Esquemas escritos desde `Docs/sentinel-openapi.yaml` (schemas Expediente,
// RegistroSanitario, Checklist, Avance y Bloqueo). Se definen aquí para no
// acoplar el feature con `features/productos`.

export const estadoVencimientoSchema = z.enum([
  'NoVerificado',
  'EnTramite',
  'Vigente',
  'PorVencer',
  'Vencido',
])

export const tipoDocumentoResumenSchema = z.looseObject({
  tipoDocumentoId: entero,
  codigo: z.string(),
  nombre: z.string(),
  autoridadEmisora: z.string().optional(),
  baseLegal: z.string().optional(),
  vigenciaMeses: entero,
})

export const catalogoItemSchema = z.looseObject({
  id: entero,
  nombre: z.string(),
})

// `tipoDocumento` es nullable en el backend (RegistroSanitarioDto.TipoDocumento?):
// null cuando el registro aún no tiene tipo de documento. Mismo criterio que
// `features/productos/schemas.ts`.
export const registroSanitarioSchema = z.looseObject({
  registroId: z.uuid(),
  productoId: z.uuid(),
  tipoDocumento: tipoDocumentoResumenSchema.nullable(),
  estado: estadoVencimientoSchema,
  numero: z.string().nullable(),
  fechaEmision: fechaIsoSchema.nullable(),
  fechaVencimiento: fechaIsoSchema.nullable(),
  diasParaVencer: z.number().int().nullable(),
  requiereVerificacion: z.boolean(),
  tieneChecklist: z.boolean(),
})

export const avanceSchema = z.looseObject({
  cumplidos: entero,
  total: entero,
  porcentaje: z.number(),
})

export const bloqueoSchema = z.looseObject({
  bloqueado: z.boolean(),
  faltantes: z.array(tipoDocumentoResumenSchema),
})

export const requisitoChecklistSchema = z.looseObject({
  checklistRequisitoId: z.uuid(),
  requisitoId: entero,
  descripcion: z.string(),
  tipoRequisito: z.enum(['Documento', 'Dato', 'Accion']),
  // `obligatorio` está en el contrato pero el backend aún no lo serializa
  // (RequisitoChecklistDto no lo expone). Opcional para no romper el parseo.
  obligatorio: z.boolean().optional(),
  orden: entero,
  estado: z.enum(['Pendiente', 'Cumplido']),
  responsable: z
    .looseObject({
      usuarioId: z.uuid(),
      nombre: z.string(),
    })
    .nullable(),
  fechaLimite: fechaIsoSchema.nullable(),
  fechaCumplimiento: z.iso.datetime().nullable(),
})

export const checklistSchema = z.looseObject({
  origen: z.enum(['Registro', 'Licencia']),
  origenId: z.uuid(),
  tipoDocumento: tipoDocumentoResumenSchema,
  avance: avanceSchema,
  bloqueo: bloqueoSchema,
  requisitos: z.array(requisitoChecklistSchema),
})

export const expedienteSchema = z.looseObject({
  generadoEn: z.iso.datetime(),
  empresa: z.looseObject({ nombre: z.string().optional() }),
  producto: z.looseObject({
    productoId: z.uuid(),
    nombre: z.string(),
    categoria: catalogoItemSchema,
  }),
  registro: registroSanitarioSchema.nullable().optional(),
  checklist: checklistSchema.nullable().optional(),
})

export type TotalesPorEstado = z.infer<typeof totalesPorEstadoSchema>
export type DashboardResumen = z.infer<typeof dashboardResumenSchema>
export type Alerta = z.infer<typeof alertaSchema>
export type AlertasResponse = z.infer<typeof alertasResponseSchema>
export type Expediente = z.infer<typeof expedienteSchema>
export type RegistroSanitarioExpediente = z.infer<typeof registroSanitarioSchema>
export type ChecklistExpediente = z.infer<typeof checklistSchema>
export type RequisitoExpediente = z.infer<typeof requisitoChecklistSchema>
// `obligatorio` es opcional hasta que el backend lo exponga; el tipo fija `boolean`
// para que los consumidores no arrastren `undefined`.
export type RequisitoChecklist = Omit<RequisitoExpediente, 'obligatorio'> & {
  obligatorio: boolean
}
export type Avance = z.infer<typeof avanceSchema>
export type Bloqueo = z.infer<typeof bloqueoSchema>
export type TipoDocumentoResumen = z.infer<typeof tipoDocumentoResumenSchema>