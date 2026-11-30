import { z } from 'zod'

export type DocumentoOrigen = 'registro' | 'licencia'

export const tipoDocumentoSchema = z.looseObject({
  tipoDocumentoId: z.number().int(),
  codigo: z.string(),
  nombre: z.string(),
  autoridadEmisora: z.string().optional(),
  baseLegal: z.string().optional(),
  vigenciaMeses: z.number().int(),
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

export type Documento = z.infer<typeof documentoSchema>
export type EmisionForm = z.infer<typeof emisionFormSchema>
