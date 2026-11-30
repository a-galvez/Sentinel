import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/shared/api/http'
import { DocumentoPanel } from './DocumentoPanel'
import type { Documento } from './schemas'

const vigente: Documento = {
  tipoDocumento: {
    tipoDocumentoId: 1,
    codigo: 'REG-MED',
    nombre: 'Registro de medicamento',
    autoridadEmisora: 'ARSA',
    baseLegal: 'Ley de farmacias',
    vigenciaMeses: 60,
  },
  estado: 'Vigente',
  numero: 'RS-0001-EJ',
  fechaEmision: '2026-10-15',
  fechaVencimiento: '2031-10-15',
  diasParaVencer: 1787,
  requiereVerificacion: false,
  tieneChecklist: false,
}

function simular(documento: Documento) {
  vi.spyOn(api, 'request').mockResolvedValue({ data: documento, status: 200 } as never)
}

afterEach(() => vi.restoreAllMocks())

describe('DocumentoPanel', () => {
  it('muestra los datos y la corrección de emisión de un documento vigente', async () => {
    simular(vigente)

    render(<DocumentoPanel origen="registro" id="producto-1" />)

    expect(await screen.findByText('RS-0001-EJ')).toBeInTheDocument()
    expect(screen.getByText('Registro de medicamento (REG-MED)')).toBeInTheDocument()
    expect(screen.getByText('ARSA')).toBeInTheDocument()
    expect(screen.getByText('Vence en 1787 días')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Corregir emisión' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dar de baja documento' })).toBeInTheDocument()
  })

  it('pregunta si ya tiene el documento cuando está NoVerificado', async () => {
    simular({
      ...vigente,
      estado: 'NoVerificado',
      numero: null,
      fechaEmision: null,
      fechaVencimiento: null,
      diasParaVencer: null,
      requiereVerificacion: true,
    })

    render(<DocumentoPanel origen="licencia" id="establecimiento-1" />)

    expect(
      await screen.findByText('¿El establecimiento ya cuenta con este documento?'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ya lo tiene' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aún no lo tiene' })).toBeInTheDocument()
  })

  it('oculta registrar emisión cuando el documento está En trámite', async () => {
    simular({
      ...vigente,
      estado: 'EnTramite',
      numero: null,
      fechaEmision: null,
      fechaVencimiento: null,
      diasParaVencer: null,
      requiereVerificacion: false,
    })

    render(<DocumentoPanel origen="registro" id="producto-1" />)

    expect(await screen.findByText('En trámite')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Registrar emisión' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Corregir emisión' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Dar de baja documento' })).toBeNull()
  })

  it('permite dar de baja un documento por vencer', async () => {
    simular({ ...vigente, estado: 'PorVencer' })

    render(<DocumentoPanel origen="registro" id="producto-1" />)

    expect(await screen.findByText('Por vencer')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dar de baja documento' })).toBeInTheDocument()
  })
})
