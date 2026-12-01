import { describe, expect, it } from 'vitest'
import { alertasResponseSchema, dashboardResumenSchema, expedienteSchema } from './schemas'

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

const tipoDocumento = {
  tipoDocumentoId: 1,
  codigo: 'REG-MED',
  nombre: 'Registro sanitario de medicamento',
  autoridadEmisora: 'ARSA',
  baseLegal: '(por verificar)',
  vigenciaMeses: 60,
}

const requisito = {
  checklistRequisitoId: '00000000-0000-4000-8000-000000000601',
  requisitoId: 1,
  descripcion: 'Solicitud',
  tipoRequisito: 'Documento',
  obligatorio: true,
  orden: 1,
  estado: 'Cumplido',
  responsable: {
    usuarioId: '00000000-0000-4000-8000-000000000001',
    nombre: 'María López',
  },
  fechaLimite: null,
  fechaCumplimiento: '2026-11-23T15:30:00Z',
}

const expediente = {
  generadoEn: '2026-11-23T15:30:00Z',
  empresa: { nombre: 'Distribuidora FarmaCentro S.A.' },
  producto: {
    productoId: '00000000-0000-4000-8000-000000000201',
    nombre: 'Paracetamol 500 mg',
    categoria: { id: 1, nombre: 'Medicamento' },
  },
  registro: {
    registroId: '00000000-0000-4000-8000-000000000401',
    productoId: '00000000-0000-4000-8000-000000000201',
    tipoDocumento,
    estado: 'EnTramite',
    numero: null,
    fechaEmision: null,
    fechaVencimiento: null,
    diasParaVencer: null,
    requiereVerificacion: false,
    tieneChecklist: true,
  },
  checklist: {
    origen: 'Registro',
    origenId: '00000000-0000-4000-8000-000000000401',
    tipoDocumento,
    avance: { cumplidos: 1, total: 6, porcentaje: 16.7 },
    bloqueo: { bloqueado: true, faltantes: [tipoDocumento] },
    requisitos: [requisito],
  },
}

describe('expedienteSchema', () => {
  it('acepta el ejemplo del OpenAPI', () => {
    expect(expedienteSchema.safeParse(expediente).success).toBe(true)
  })

  it('acepta registro y checklist nulos u omitidos', () => {
    expect(
      expedienteSchema.safeParse({ ...expediente, registro: null, checklist: null }).success,
    ).toBe(true)

    const sin = { ...expediente } as Record<string, unknown>
    delete sin.registro
    delete sin.checklist

    expect(expedienteSchema.safeParse(sin).success).toBe(true)
  })

  it('acepta un registro sin tipo de documento', () => {
    const sinTipo = {
      ...expediente,
      registro: { ...expediente.registro, tipoDocumento: null },
    }

    expect(expedienteSchema.safeParse(sinTipo).success).toBe(true)
  })

  it('acepta requisitos sin las columnas obligatorio', () => {
    const sinObligatorio = {
      ...expediente,
      checklist: {
        ...expediente.checklist,
        requisitos: [{ ...requisito, obligatorio: undefined }],
      },
    }

    const parsed = expedienteSchema.safeParse(sinObligatorio)
    expect(parsed.success).toBe(true)
    expect(parsed.success && parsed.data.checklist?.requisitos[0].obligatorio).toBeUndefined()
  })

  it('rechaza generadoEn que no es fecha y hora ISO', () => {
    const malo = { ...expediente, generadoEn: '2026-11-23' }

    expect(expedienteSchema.safeParse(malo).success).toBe(false)
  })
})