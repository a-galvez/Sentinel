import { describe, expect, it } from 'vitest'
import {
  crearProductoFormSchema,
  editarProductoFormSchema,
  productoPaginaSchema,
  productoResumenSchema,
} from './schemas'

// Respuesta real de GET /productos (ver Docs/sentinel-openapi.yaml).
const producto = {
  productoId: '00000000-0000-4000-8000-000000000201',
  nombre: 'Paracetamol 500 mg',
  categoria: { id: 1, nombre: 'Medicamento' },
  registro: {
    registroId: '00000000-0000-4000-8000-000000000401',
    productoId: '00000000-0000-4000-8000-000000000201',
    tipoDocumento: {
      tipoDocumentoId: 1,
      codigo: 'REG-MED',
      nombre: 'Registro de medicamento',
      autoridadEmisora: 'ARSA',
      baseLegal: 'Acuerdo 123',
      vigenciaMeses: 60,
    },
    estado: 'Vigente',
    numero: 'RS-0001-EJ',
    fechaEmision: '2026-10-15',
    fechaVencimiento: '2031-10-15',
    diasParaVencer: 1787,
    requiereVerificacion: false,
    tieneChecklist: false,
  },
}

describe('productoPaginaSchema', () => {
  it('acepta una página con productos y su registro', () => {
    const r = productoPaginaSchema.safeParse({
      pagina: 1,
      tamanoPagina: 20,
      total: 1,
      items: [producto],
    })
    expect(r.success).toBe(true)
  })

  it('acepta un producto sin registro (ninguna regla aplicó)', () => {
    const r = productoResumenSchema.safeParse({ ...producto, registro: null })
    expect(r.success).toBe(true)
  })

  it('acepta tipoDocumento nulo dentro del registro', () => {
    const r = productoResumenSchema.safeParse({
      ...producto,
      registro: { ...producto.registro, tipoDocumento: null },
    })
    expect(r.success).toBe(true)
  })

  it('rechaza un estado fuera del contrato', () => {
    const r = productoResumenSchema.safeParse({
      ...producto,
      registro: { ...producto.registro, estado: 'Aprobado' },
    })
    expect(r.success).toBe(false)
  })

  it('rechaza ids de catálogo que no sean enteros', () => {
    const r = productoResumenSchema.safeParse({
      ...producto,
      categoria: { id: '1', nombre: 'Medicamento' },
    })
    expect(r.success).toBe(false)
  })

  it('rechaza una fecha que no sea AAAA-MM-DD', () => {
    const r = productoResumenSchema.safeParse({
      ...producto,
      registro: { ...producto.registro, fechaEmision: '15/10/2026' },
    })
    expect(r.success).toBe(false)
  })
})

describe('crearProductoFormSchema', () => {
  it('convierte la categoría del <select> a número', () => {
    const r = crearProductoFormSchema.safeParse({
      nombre: 'Ibuprofeno 400 mg',
      categoriaProductoId: '3',
    })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.categoriaProductoId).toBe(3)
  })

  it('rechaza no seleccionar categoría', () => {
    const r = crearProductoFormSchema.safeParse({
      nombre: 'Ibuprofeno 400 mg',
      categoriaProductoId: '',
    })
    expect(r.success).toBe(false)
  })

  it('rechaza un nombre en blanco', () => {
    const r = crearProductoFormSchema.safeParse({
      nombre: '   ',
      categoriaProductoId: 1,
    })
    expect(r.success).toBe(false)
  })

  it('rechaza un nombre de más de 200 caracteres', () => {
    const r = crearProductoFormSchema.safeParse({
      nombre: 'a'.repeat(201),
      categoriaProductoId: 1,
    })
    expect(r.success).toBe(false)
  })
})

describe('editarProductoFormSchema', () => {
  it('acepta un nombre válido', () => {
    expect(editarProductoFormSchema.safeParse({ nombre: 'Paracetamol 500 mg' }).success).toBe(
      true,
    )
  })

  it('rechaza un nombre vacío', () => {
    expect(editarProductoFormSchema.safeParse({ nombre: '' }).success).toBe(false)
  })
})
