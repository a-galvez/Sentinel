import { describe, expect, it } from 'vitest'
import { alertasResponseSchema, dashboardResumenSchema } from './schemas'

const resumen = {
  fechaReferencia: '2026-11-23',
  productos: { noVerificado: 1, enTramite: 2, vigente: 5, porVencer: 1, vencido: 1 },
  licencias: { noVerificado: 0, enTramite: 1, vigente: 2, porVencer: 1, vencido: 0 },
}

const alertas = {
  fechaReferencia: '2026-11-23',
  total: 2,
  vencidos: [
    {
      tipo: 'Producto',
      productoId: '00000000-0000-4000-8000-000000000204',
      nombre: 'Amoxicilina 500 mg',
      numero: 'RS-0002-EJ',
      fechaVencimiento: '2026-11-01',
      diasParaVencer: -22,
      estado: 'Vencido',
    },
  ],
  hasta30Dias: [
    {
      tipo: 'Licencia',
      establecimientoId: '00000000-0000-4000-8000-000000000503',
      nombre: 'Farmacia Central',
      numero: 'LS-0002-EJ',
      fechaVencimiento: '2026-12-10',
      diasParaVencer: 17,
      estado: 'PorVencer',
    },
  ],
  de31A60Dias: [],
  de61A90Dias: [],
}

const alertasVacias = {
  fechaReferencia: '2026-11-29',
  total: 0,
  vencidos: [],
  hasta30Dias: [],
  de31A60Dias: [],
  de61A90Dias: [],
}

describe('dashboardResumenSchema', () => {
  it('acepta el ejemplo del OpenAPI', () => {
    expect(dashboardResumenSchema.safeParse(resumen).success).toBe(true)
  })

  it('rechaza totales que no son enteros', () => {
    const malo = { ...resumen, productos: { ...resumen.productos, vigente: 1.5 } }

    expect(dashboardResumenSchema.safeParse(malo).success).toBe(false)
  })
})

describe('alertasResponseSchema', () => {
  it('acepta el ejemplo del OpenAPI', () => {
    expect(alertasResponseSchema.safeParse(alertas).success).toBe(true)
  })

  it('acepta una respuesta sin alertas', () => {
    expect(alertasResponseSchema.safeParse(alertasVacias).success).toBe(true)
  })

  it('rechaza estados que no generan alertas', () => {
    const malo = {
      ...alertas,
      vencidos: [{ ...alertas.vencidos[0], estado: 'Vigente' }],
    }

    expect(alertasResponseSchema.safeParse(malo).success).toBe(false)
  })
})