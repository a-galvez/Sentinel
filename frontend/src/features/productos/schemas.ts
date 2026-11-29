import { z } from 'zod'

// Esquemas escritos desde `Docs/sentinel-openapi.yaml`.
// Las respuestas usan `looseObject`: tolera campos que el backend agregue sin
// romper el parseo, que es lo mismo que hace `features/auth/schemas.ts`.

const uuidSchema = z.uuid()

const fechaIsoSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD.')

export const estadoVencimientoSchema = z.enum([
  'NoVerificado',
  'EnTramite',
  'Vigente',
  'PorVencer',
  'Vencido',
])

export const catalogoItemSchema = z.looseObject({
  id: z.number().int(),
  nombre: z.string(),
})

export const estadoCatalogoItemSchema = z.looseObject({
  codigo: estadoVencimientoSchema,
  nombre: z.string(),
})

export const tipoDocumentoResumenSchema = z.looseObject({
  tipoDocumentoId: z.number().int(),
  codigo: z.string(),
  nombre: z.string(),
  autoridadEmisora: z.string(),
  baseLegal: z.string(),
  vigenciaMeses: z.number().int(),
})

// `tipoDocumento` es nullable en el backend (RegistroSanitarioDto.TipoDocumento?),
// aunque el contrato lo marque como requerido: si se exige objeto, el parseo
// falla y `request()` lanza "Respuesta con formato inesperado".
export const registroSanitarioSchema = z.looseObject({
  registroId: uuidSchema,
  productoId: uuidSchema,
  tipoDocumento: tipoDocumentoResumenSchema.nullable(),
  estado: estadoVencimientoSchema,
  numero: z.string().nullable(),
  fechaEmision: fechaIsoSchema.nullable(),
  fechaVencimiento: fechaIsoSchema.nullable(),
  diasParaVencer: z.number().int().nullable(),
  requiereVerificacion: z.boolean(),
  tieneChecklist: z.boolean(),
})

// `registro` es null cuando ninguna regla aplicó o el registro fue dado de baja.
export const productoResumenSchema = z.looseObject({
  productoId: uuidSchema,
  nombre: z.string(),
  categoria: catalogoItemSchema,
  registro: registroSanitarioSchema.nullable(),
})

export const productoPaginaSchema = z.looseObject({
  pagina: z.number().int(),
  tamanoPagina: z.number().int(),
  total: z.number().int(),
  items: z.array(productoResumenSchema),
})

// `mensaje` solo viene cuando no se aplicó ninguna regla (producto sin registro).
export const productoCreadoSchema = z.looseObject({
  producto: productoResumenSchema,
  mensaje: z.string().nullable().optional(),
})

export const catalogoItemsSchema = z.array(catalogoItemSchema)
export const estadosCatalogoSchema = z.array(estadoCatalogoItemSchema)

// --- Formularios ---

// `categoriaProductoId` llega como string desde el <select>; `coerce` lo
// convierte a número. El mínimo descarta el caso "sin selección" ('' -> 0).
export const crearProductoFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio.')
    .max(200, 'El nombre no puede superar 200 caracteres.'),
  categoriaProductoId: z.coerce
    .number()
    .int('Selecciona una categoría.')
    .positive('Selecciona una categoría.'),
})

// La categoría es inmutable según el contrato, así que el formulario de edición
// solo maneja el nombre.
export const editarProductoFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre no puede estar vacío.')
    .max(200, 'El nombre no puede superar 200 caracteres.'),
})

export type EstadoVencimiento = z.infer<typeof estadoVencimientoSchema>
export type CatalogoItem = z.infer<typeof catalogoItemSchema>
export type EstadoCatalogoItem = z.infer<typeof estadoCatalogoItemSchema>
export type TipoDocumentoResumen = z.infer<typeof tipoDocumentoResumenSchema>
export type RegistroSanitario = z.infer<typeof registroSanitarioSchema>
export type Producto = z.infer<typeof productoResumenSchema>
export type ProductoPagina = z.infer<typeof productoPaginaSchema>
export type ProductoCreado = z.infer<typeof productoCreadoSchema>
// `z.coerce` hace que la entrada sea `unknown` (el <select> manda string) y la
// salida `number`. react-hook-form necesita ambos tipos: los campos del formulario
// y el valor que se envía a la API.
export type CrearProductoFormInput = z.input<typeof crearProductoFormSchema>
export type CrearProductoForm = z.output<typeof crearProductoFormSchema>
export type EditarProductoForm = z.infer<typeof editarProductoFormSchema>
