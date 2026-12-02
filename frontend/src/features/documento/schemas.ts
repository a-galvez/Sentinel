import { z } from 'zod'

export type DocumentoOrigen = 'registro' | 'licencia'

const entero = z.number().int()

export const tipoDocumentoSchema = z.looseObject({
  tipoDocumentoId: entero,
  codigo: z.string(),
  nombre: z.string(),
  autoridadEmisora: z.string().optional(),
  baseLegal: z.string().optional(),
  vigenciaMeses: entero,
})

export const documentoSchema = z.looseObject({
  tipoDocumento: tipoDocumentoSchema.nullable(),
  estado: z.enum([
    'NoVerificado',
    'EnTramite',
    'Vigente',
    'PorVencer',
    'Vencido',
  ]),
  numero: z.string().nullable(),
  fechaEmision: z.iso.date().nullable(),
  fechaVencimiento: z.iso.date().nullable(),
  diasParaVencer: z.number().int().nullable(),
  requiereVerificacion: z.boolean(),
  tieneChecklist: z.boolean(),
})

const fechaIsoSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD.')

export const emisionFormSchema = z.object({
  numero: z
    .string()
    .trim()
    .min(1, 'El número es obligatorio.')
    .max(100, 'El número no puede superar 100 caracteres.'),
  fechaEmision: fechaIsoSchema,
})

export const checklistSchema = z.looseObject({
  origen: z.enum(['Registro', 'Licencia']),
  origenId: z.uuid(),
  tipoDocumento: tipoDocumentoSchema,
  avance: z.looseObject({
    cumplidos: entero,
    total: entero,
    porcentaje: z.number(),
  }),
  requisitos: z.array(
    z.looseObject({
      checklistRequisitoId: z.uuid(),
      requisitoId: entero,
      descripcion: z.string(),
      tipoRequisito: z.enum(['Documento', 'Dato', 'Accion']),
      obligatorio: z.boolean(),
      orden: entero,
      estado: z.enum(['Pendiente', 'Cumplido']),
    }),
  ),
})

export type Documento = z.infer<typeof documentoSchema>
export type EmisionForm = z.infer<typeof emisionFormSchema>
export type Checklist = z.infer<typeof checklistSchema>
export type RequisitoChecklist = Checklist['requisitos'][number]
export type EstadoRequisitoChecklist = RequisitoChecklist['estado']
