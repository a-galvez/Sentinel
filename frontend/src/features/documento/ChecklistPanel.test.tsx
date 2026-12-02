import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/shared/api/http'
import { ChecklistPanel } from './ChecklistPanel'
import type { Checklist } from './schemas'

function checklist(estado: 'Pendiente' | 'Cumplido'): Checklist {
  return {
    origen: 'Registro',
    origenId: '33333333-3333-4333-8333-333333333333',
    tipoDocumento: { tipoDocumentoId: 1, codigo: 'REG-MED', nombre: 'Registro', vigenciaMeses: 60 },
    avance: { cumplidos: estado === 'Cumplido' ? 1 : 0, total: 1, porcentaje: 0 },
    requisitos: [
      { checklistRequisitoId: '22222222-2222-4222-8222-222222222222', requisitoId: 1, descripcion: 'Solicitud', tipoRequisito: 'Documento', obligatorio: true, orden: 0, estado },
    ],
  }
}

const documento = {
  tipoDocumento: { tipoDocumentoId: 1, codigo: 'REG-MED', nombre: 'Registro', vigenciaMeses: 60 },
  estado: 'Vigente',
  numero: 'RS-1',
  fechaEmision: '2026-12-01',
  fechaVencimiento: '2031-12-01',
  diasParaVencer: 1,
  requiereVerificacion: false,
  tieneChecklist: true,
}

afterEach(() => vi.restoreAllMocks())

describe('ChecklistPanel', () => {
  it('al completar todo muestra la emisión y la registra', async () => {
    const usuario = userEvent.setup()
    let estado: 'Pendiente' | 'Cumplido' = 'Pendiente'
    const spy = vi.spyOn(api, 'request').mockImplementation(async (config) => {
      if (config.url?.endsWith('/registro')) return { data: documento, status: 200 } as never
      if (config.method === 'PATCH') {
        estado = (config.data as { estado: 'Pendiente' | 'Cumplido' }).estado
        return { status: 204 } as never
      }
      return { data: checklist(estado), status: 200 } as never
    })

    render(<ChecklistPanel origen="registro" id="11111111-1111-4111-8111-111111111111" />)
    expect(await screen.findByText('1')).toBeInTheDocument()

    await usuario.click(await screen.findByRole('checkbox'))
    await screen.findByRole('button', { name: 'Registrar emisión' })
    fireEvent.change(screen.getByLabelText('Número'), { target: { value: 'RS-1' } })
    fireEvent.change(screen.getByLabelText('Fecha de emisión'), { target: { value: '2026-12-01' } })
    await usuario.click(await screen.findByRole('button', { name: 'Registrar emisión' }))

    const emision = spy.mock.calls.find(([config]) => config.url?.endsWith('/registro'))?.[0]
    expect(emision?.data).toEqual({ numero: 'RS-1', fechaEmision: '2026-12-01' })
    expect(await screen.findByText(/solo lectura/)).toBeInTheDocument()
  })
})
