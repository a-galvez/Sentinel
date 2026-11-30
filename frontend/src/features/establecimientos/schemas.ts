import { z } from 'zod'

// --- Catálogos ---
//Valida los tipos de establecimiento
export const catalogoItemSchema = z.looseObject({
  id: z.number().int(),
  nombre: z.string(),
})

export const tiposEstablecimientoSchema = z.array(catalogoItemSchema)

// --- Documento y licencia ---

export const estadoLicenciaSchema = z.enum([
  'NoVerificado',
  'EnTramite',
  'Vigente',
  'PorVencer',
  'Vencido',
])
//El docuemnto que asignó el motor
export const tipoDocumentoResumenSchema = z.looseObject({
  tipoDocumentoId: z.number().int(),
  codigo: z.string(),
  nombre: z.string(),
  // Opcionales en el OpenAPI aunque el backend hoy los envía siempre.
  autoridadEmisora: z.string().optional(),
  baseLegal: z.string().optional(),
  vigenciaMeses: z.number().int(),
})

//La licencia completa
export const licenciaSanitariaSchema = z.looseObject({
  licenciaId: z.uuid(),
  establecimientoId: z.uuid(),
  tipoDocumento: tipoDocumentoResumenSchema,
  estado: estadoLicenciaSchema,
  numero: z.string().nullable(),
  fechaEmision: z.iso.date().nullable(),
  fechaVencimiento: z.iso.date().nullable(),
  diasParaVencer: z.number().int().nullable(),
  requiereVerificacion: z.boolean(),
  tieneChecklist: z.boolean(),
})

// --- Establecimiento ---

export const establecimientoResumenSchema = z.looseObject({
  establecimientoId: z.uuid(),
  nombre: z.string(),
  tipo: catalogoItemSchema,
  ubicacion: z.string(),
  // Nula si ninguna regla aplicó o la licencia fue dada de baja.
  licencia: licenciaSanitariaSchema.nullable(),
})

export const establecimientoDetalleSchema = establecimientoResumenSchema

export const establecimientoPaginaSchema = z.looseObject({
  pagina: z.number().int(),
  tamanoPagina: z.number().int(),
  total: z.number().int(),
  items: z.array(establecimientoResumenSchema),
})

export const establecimientoCreadoResponseSchema = z.looseObject({
  establecimiento: establecimientoResumenSchema,
  // Presente solo si ninguna regla aplicó: se guardó sin licencia ni checklist.
  mensaje: z.string().nullable().optional(),
})

// --- Formulario ---
// El <select> entrega string; se convierte a número en api.ts.
// Se exige un entero positivo sin ceros a la izquierda.

export const crearEstablecimientoFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'Ingresa el nombre del establecimiento.')
    .max(200, 'El nombre no puede superar 200 caracteres.'),
  tipoEstablecimientoId: z
    .string()
    .regex(/^[1-9]\d*$/, 'Selecciona el tipo de establecimiento.'),
  ubicacion: z
    .string()
    .trim()
    .min(1, 'Ingresa la ubicación.')
    .max(300, 'La ubicación no puede superar 300 caracteres.'),
})

// --- Tipos inferidos ---

export type CatalogoItem = z.infer<typeof catalogoItemSchema>
export type TipoEstablecimiento = CatalogoItem
export type EstadoLicencia = z.infer<typeof estadoLicenciaSchema>
export type TipoDocumentoResumen = z.infer<typeof tipoDocumentoResumenSchema>
export type LicenciaSanitaria = z.infer<typeof licenciaSanitariaSchema>
export type EstablecimientoResumen = z.infer<typeof establecimientoResumenSchema>
export type EstablecimientoDetalle = z.infer<typeof establecimientoDetalleSchema>
export type EstablecimientoPagina = z.infer<typeof establecimientoPaginaSchema>
export type EstablecimientoCreadoResponse = z.infer<
  typeof establecimientoCreadoResponseSchema
>
export type CrearEstablecimientoForm = z.infer<
  typeof crearEstablecimientoFormSchema
>
