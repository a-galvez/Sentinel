import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api/errors'
import { api } from '@/shared/api/http'
import { FormularioEstablecimiento } from './FormularioEstablecimiento'

const tipos = [
  { id: 1, nombre: 'Farmacia' },
  { id: 2, nombre: 'Bodega' },
]

const props = {
  onCancelar: () => {},
}

// GET de catálogo OK y POST que rechaza; el flujo de error se prueba con
// request() real sobre un AxiosError ProblemDetails, como llega de .NET.
function simularApi(postError?: unknown) {
  vi.spyOn(api, 'request').mockImplementation(async (config) => {
    if (config.method === 'POST') {
      throw postError
    }
    return { data: tipos, status: 200 } as never
  })
}

function error400(errors: Record<string, string[]>): AxiosError {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status: 400,
    statusText: 'Bad Request',
    headers: {},
    config: {} as never,
    data: {
      title: 'Datos inválidos',
      detail: 'Uno o más campos no son válidos.',
      errors,
    },
  })
}

afterEach(() => vi.restoreAllMocks())

describe('FormularioEstablecimiento (errores de FluentValidation)', () => {
  it('pinta en su campo los mensajes 400 que devuelve .NET', async () => {
    simularApi(error400({ Ubicacion: ['La ubicación ya está registrada.'] }))
    const usuario = userEvent.setup()

    render(<FormularioEstablecimiento {...props} onCreado={() => {}} />)

    await usuario.type(await screen.findByLabelText('Nombre'), 'Farmacia Central')
    await usuario.selectOptions(screen.getByLabelText('Tipo de establecimiento'), '1')
    await usuario.type(screen.getByLabelText('Ubicación'), 'Tegucigalpa')
    await usuario.click(screen.getByRole('button', { name: 'Guardar establecimiento' }))

    expect(
      await screen.findByText('La ubicación ya está registrada.'),
    ).toBeInTheDocument()
  })

  it('muestra en root el mensaje cuando el 400 no trae errors por campo', async () => {
    simularApi(new ApiError(400, 'Solicitud incorrecta'))
    const usuario = userEvent.setup()

    render(<FormularioEstablecimiento {...props} onCreado={() => {}} />)

    await usuario.type(await screen.findByLabelText('Nombre'), 'Farmacia Central')
    await usuario.selectOptions(screen.getByLabelText('Tipo de establecimiento'), '1')
    await usuario.type(screen.getByLabelText('Ubicación'), 'Tegucigalpa')
    await usuario.click(screen.getByRole('button', { name: 'Guardar establecimiento' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Solicitud incorrecta')
  })
})
