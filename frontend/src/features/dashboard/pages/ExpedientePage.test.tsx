import { render, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import type { AxiosAdapter, AxiosResponse } from 'axios'
import { AxiosError } from 'axios'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/features/auth/auth-context'
import type { AuthContextValue } from '@/features/auth/auth-context'
import { api } from '@/shared/api/http'
import type { Expediente } from '../schemas'
import { ExpedientePage } from './ExpedientePage'

// Provee solo lo que ExpedientePage usa (estado de sesión) sin montar el
// AuthProvider completo (que dispararía la restauración de sesión en tests).
const authAutenticado: AuthContextValue = {
  estado: 'autenticado',
  usuario: null,
  login: vi.fn(),
  registro: vi.fn(),
  logout: vi.fn(),
}

function renderPagina(ui: ReactElement): ReturnType<typeof render> {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <AuthContext.Provider value={authAutenticado}>{children}</AuthContext.Provider>
  )
  return render(ui, { wrapper: Wrapper })
}

const PRODUCTO_ID = '00000000-0000-4000-8000-000000000201'

const tipoDocumento = {
  tipoDocumentoId: 1,
  codigo: 'REG-MED',
  nombre: 'Registro sanitario de medicamento',
  autoridadEmisora: 'ARSA',
  baseLegal: '(por verificar)',
  vigenciaMeses: 60,
}

const expediente: Expediente = {
  generadoEn: '2026-11-23T15:30:00Z',
  empresa: { nombre: 'Distribuidora FarmaCentro S.A.' },
  producto: {
    productoId: PRODUCTO_ID,
    nombre: 'Paracetamol 500 mg',
    categoria: { id: 1, nombre: 'Medicamento' },
  },
  registro: {
    registroId: '00000000-0000-4000-8000-000000000401',
    productoId: PRODUCTO_ID,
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
    requisitos: [
      {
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
      },
    ],
  },
}

const adapterOriginal = api.defaults.adapter

function respuesta(config: Parameters<AxiosAdapter>[0], data: unknown): AxiosResponse {
  return { data, status: 200, statusText: 'OK', headers: {}, config }
}

function usarExpediente(data: unknown) {
  api.defaults.adapter = async (config) => respuesta(config, data)
}

function usarError(status: number, detail: string) {
  api.defaults.adapter = async (config) => {
    throw new AxiosError(detail, 'ERR_BAD_RESPONSE', config, undefined, {
      data: { status, title: 'Error', detail },
      status,
      statusText: '',
      headers: {},
      config,
    })
  }
}

afterEach(() => {
  api.defaults.adapter = adapterOriginal
  vi.restoreAllMocks()
})

describe('ExpedientePage', () => {
  it('muestra un cargador mientras llega el expediente', () => {
    api.defaults.adapter = () => new Promise<AxiosResponse>(() => {})

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('muestra el expediente que devuelve la API', async () => {
    usarExpediente(expediente)

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(
      await screen.findByRole('heading', { name: 'Registro sanitario de medicamento' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Paracetamol 500 mg')).toBeInTheDocument()
    expect(screen.getByText('(por verificar)')).toBeInTheDocument()
    expect(screen.getByText(/Generado el 23\/11\/2026 09:30/)).toBeInTheDocument()
    expect(screen.getByText('1 de 6 · 16.7 %')).toBeInTheDocument()
    expect(screen.getByText(/Origen: Registro/)).toBeInTheDocument()
    expect(screen.queryByText('Documento bloqueado')).not.toBeInTheDocument()

    // Encabezado de la tabla + 1 requisito del fixture.
    expect(screen.getAllByRole('row')).toHaveLength(2)
  })

  it('avisa cuando el producto no existe o está dado de baja', async () => {
    usarError(404, 'Producto no encontrado.')

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(
      await screen.findByText('El producto no existe o fue dado de baja.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al producto' })).toHaveAttribute(
      'href',
      `#/productos/${PRODUCTO_ID}`,
    )
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  it('permite reintentar ante otros errores', async () => {
    const user = userEvent.setup()
    usarError(500, 'Ocurrió un error inesperado.')

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)
    await screen.findByText('Ocurrió un error inesperado.')

    usarExpediente(expediente) // ahora la API responde bien
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await screen.findByRole('heading', { name: 'Registro sanitario de medicamento' }),
    ).toBeInTheDocument()
  })

  it('imprime la hoja desde el botón', async () => {
      const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
      usarExpediente(expediente)
      const user = userEvent.setup()

      renderPagina(<ExpedientePage id={PRODUCTO_ID} />)
      await screen.findByRole('heading', { name: 'Registro sanitario de medicamento' })

      await user.click(screen.getByRole('button', { name: /Imprimir/ }))

      expect(imprimir).toHaveBeenCalledTimes(1)
    })

    it('muestra aviso cuando no hay registro ni checklist', async () => {
    usarExpediente({ ...expediente, registro: null, checklist: null })

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(await screen.findByText('Sin registro sanitario')).toBeInTheDocument()
    expect(screen.queryByText('Checklist')).not.toBeInTheDocument()
  })

  it('muestra aviso cuando no hay registro ni checklist', async () => {
    usarExpediente({ ...expediente, registro: null, checklist: null })

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(
      await screen.findByRole('heading', { name: 'Sin registro sanitario' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Paracetamol 500 mg')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Checklist' })).not.toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('avisa cuántos días lleva vencido el registro', async () => {
    usarExpediente({
      ...expediente,
      registro: {
        ...expediente.registro!,
        estado: 'Vencido',
        numero: 'RS-0001-EJ',
        fechaEmision: '2021-11-01',
        fechaVencimiento: '2026-11-01',
        diasParaVencer: -22,
        requiereVerificacion: false,
        tieneChecklist: false,
      },
      checklist: null,
    })

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(
      await screen.findByText(/lleva 22 días vencido/),
    ).toBeInTheDocument()
    // Con el aviso de vencido, la fila "Días para vencer" no se muestra.
    expect(screen.queryByText('Días para vencer')).not.toBeInTheDocument()
  })

  it('usa el singular cuando lleva un solo día vencido', async () => {
    usarExpediente({
      ...expediente,
      registro: {
        ...expediente.registro!,
        estado: 'Vencido',
        numero: 'RS-0001-EJ',
        fechaEmision: '2021-11-22',
        fechaVencimiento: '2026-11-22',
        diasParaVencer: -1,
        tieneChecklist: false,
      },
      checklist: null,
    })

    renderPagina(<ExpedientePage id={PRODUCTO_ID} />)

    expect(await screen.findByText(/lleva 1 día vencido/)).toBeInTheDocument()
  })
})