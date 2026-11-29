import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TarjetaRegistro } from './TarjetaRegistro'
import type { RegistroSanitario } from '../schemas'

const registro: RegistroSanitario = {
  registroId: '00000000-0000-4000-8000-000000000401',
  productoId: '00000000-0000-4000-8000-000000000201',
  tipoDocumento: {
    tipoDocumentoId: 1,
    codigo: 'REG_SANITARIO_PROD',
    nombre: 'Registro sanitario de producto',
    autoridadEmisora: 'ARSA',
    baseLegal: 'Reglamento de registro sanitario',
    vigenciaMeses: 60,
  },
  estado: 'Vigente',
  numero: 'RS-0001-EJ',
  fechaEmision: '2026-01-15',
  fechaVencimiento: '2031-01-15',
  diasParaVencer: 1509,
  requiereVerificacion: false,
  tieneChecklist: true,
}

describe('TarjetaRegistro', () => {
  it('avisa cuando el producto no tiene registro', () => {
    render(<TarjetaRegistro registro={null} />)
    expect(screen.getByText('Sin registro sanitario')).toBeInTheDocument()
  })

  it('muestra estado, número y fechas del registro', () => {
    render(<TarjetaRegistro registro={registro} />)

    expect(screen.getByText('Vigente')).toBeInTheDocument()
    expect(screen.getByText('RS-0001-EJ')).toBeInTheDocument()
    expect(screen.getByText('15/01/2026')).toBeInTheDocument()
    expect(screen.getByText('15/01/2031')).toBeInTheDocument()
    expect(screen.getByText('ARSA')).toBeInTheDocument()
    expect(screen.getByText('1509')).toBeInTheDocument()
  })
})
