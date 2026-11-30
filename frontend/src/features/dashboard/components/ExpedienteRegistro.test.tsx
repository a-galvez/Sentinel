import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { RegistroSanitarioExpediente } from '../schemas'
import { ExpedienteRegistro } from './ExpedienteRegistro'

function registro(
  overrides: Partial<RegistroSanitarioExpediente> = {},
): RegistroSanitarioExpediente {
  return {
    registroId: '00000000-0000-4000-8000-000000000401',
    productoId: '00000000-0000-4000-8000-000000000201',
    tipoDocumento: {
      tipoDocumentoId: 1,
      codigo: 'REG-MED',
      nombre: 'Registro sanitario de medicamento',
      autoridadEmisora: 'ARSA',
      baseLegal: '(por verificar)',
      vigenciaMeses: 60,
    },
    estado: 'Vigente',
    numero: 'RS-0001-EJ',
    fechaEmision: '2026-01-10',
    fechaVencimiento: '2031-01-10',
    diasParaVencer: 1500,
    requiereVerificacion: false,
    tieneChecklist: false,
    ...overrides,
  }
}

function fila(etiqueta: string): HTMLElement {
  return screen.getByText(etiqueta).closest('div') as HTMLElement
}

describe('ExpedienteRegistro', () => {
  it('muestra el nombre del documento y sus datos del contrato', () => {
    render(<ExpedienteRegistro registro={registro()} />)

    expect(
      screen.getByRole('heading', { name: 'Registro sanitario de medicamento' }),
    ).toBeInTheDocument()
    expect(fila('Autoridad emisora')).toHaveTextContent('ARSA')
    expect(fila('Base legal')).toHaveTextContent('(por verificar)')
    expect(fila('Requiere verificación')).toHaveTextContent('No')
  })

  it('usa — cuando autoridad emisora y base legal vienen vacías', () => {
    render(
      <ExpedienteRegistro
        registro={registro({
          tipoDocumento: {
            tipoDocumentoId: 1,
            codigo: 'REG-MED',
            nombre: 'Registro sanitario de medicamento',
            autoridadEmisora: '',
            baseLegal: '',
            vigenciaMeses: 60,
          },
        })}
      />,
    )

    expect(fila('Autoridad emisora')).toHaveTextContent('—')
    expect(fila('Base legal')).toHaveTextContent('—')
  })

  it('muestra cuántos días lleva vencido sin exponer el número negativo', () => {
    render(
      <ExpedienteRegistro
        registro={registro({
          estado: 'Vencido',
          fechaVencimiento: '2026-11-01',
          diasParaVencer: -22,
        })}
      />,
    )

    expect(
      screen.getByText('El documento "Registro sanitario de medicamento" lleva 22 días vencido.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Días para vencer')).not.toBeInTheDocument()
    expect(screen.queryByText('-22')).not.toBeInTheDocument()
  })

  it('muestra el aviso cuando no hay registro', () => {
    render(<ExpedienteRegistro registro={null} />)

    expect(
      screen.getByRole('heading', { name: 'Sin registro sanitario' }),
    ).toBeInTheDocument()
  })
})
