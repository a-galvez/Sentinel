import { z } from 'zod'

const entero = z.number().int()

export const checklistSchema = z.looseObject({
  origen: z.enum(['Registro', 'Licencia']),
  origenId: z.uuid(),
  tipoDocumento: z.looseObject({
    tipoDocumentoId: entero,
    codigo: z.string(),
    nombre: z.string(),
    vigenciaMeses: entero,
  }),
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
      orden: entero,
      estado: z.enum(['Pendiente', 'Cumplido']),
    }),
  ),
})

export type Checklist = z.infer<typeof checklistSchema>
export type RequisitoChecklist = Checklist['requisitos'][number]
export type EstadoRequisitoChecklist = RequisitoChecklist['estado']
