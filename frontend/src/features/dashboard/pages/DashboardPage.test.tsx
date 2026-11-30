import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AlertasResponse, DashboardResumen } from '../schemas'
import { DashboardPage } from './DashboardPage'

const { useFetchMock } = vi.hoisted(() => ({ useFetchMock: vi.fn() }))

vi.mock('@/shared/api/useFetch', () => ({ useFetch: useFetchMock }))

vi.mock('../mock', () => ({
  USAR_DATOS_MOCK: false,
  dashboardResumenMock: null,
  alertasMock: null,
}))

const resumen: DashboardResumen = {
  fechaReferencia: '2026-11-23',
  productos: { noVerificado: 1, enTramite: 2, vigente: 5, porVencer: 1, vencido: 1 },
  licencias: { noVerificado: 0, enTramite: 1, vigente: 2, porVencer: 1, vencido: 0 },
}

const alertas: AlertasResponse = {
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

const alertasVacias: AlertasResponse = {
  fechaReferencia: '2026-11-23',
  total: 0,
  vencidos: [],
  hasta30Dias: [],
  de31A60Dias: [],
  de61A90Dias: [],
}

function cargando() {
  return { data: null, loading: true, error: null, reload: vi.fn() }
}

function ok<T>(data: T) {
  return { data, loading: false, error: null, reload: vi.fn() }
}

function mockear(resumenResp: unknown, alertasResp: unknown) {
  useFetchMock.mockImplementation((url: string | null) =>
    url === '/dashboard/resumen' ? resumenResp : alertasResp,
  )
}

beforeEach(() => useFetchMock.mockReset())

describe('DashboardPage', () => {
  it('muestra un cargador por cada sección mientras carga', () => {
    useFetchMock.mockReturnValue(cargando())

    render(<DashboardPage />)

    expect(screen.getAllByRole('status')).toHaveLength(2)
  })

  it('muestra los totales de productos y licencias', () => {
    mockear(ok(resumen), ok(alertasVacias))

    render(<DashboardPage />)

    const productos = screen.getByRole('heading', { name: 'Productos' }).closest('section')
    const licencias = screen.getByRole('heading', { name: 'Licencias' }).closest('section')

    expect(productos).not.toBeNull()
    expect(licencias).not.toBeNull()

    expect(within(productos as HTMLElement).getByText('10 en total')).toBeInTheDocument()
    expect(within(licencias as HTMLElement).getByText('4 en total')).toBeInTheDocument()

    expect(screen.getByText('No hay alertas de vencimiento.')).toBeInTheDocument()
  })

  it('agrupa las alertas y enlaza al detalle', () => {
    mockear(ok(resumen), ok(alertas))

    render(<DashboardPage />)

    expect(screen.getByRole('heading', { name: /Vencidos/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Hasta 30 días/ })).toBeInTheDocument()
    expect(screen.getByText('Vencido hace 22 días')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /Amoxicilina 500 mg/ })).toHaveAttribute(
      'href',
      '#/productos/00000000-0000-4000-8000-000000000204',
    )

    expect(screen.getByRole('link', { name: /Farmacia Central/ })).toHaveAttribute(
      'href',
      '#/establecimientos/00000000-0000-4000-8000-000000000503',
    )
  })
})