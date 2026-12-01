
import axios from 'axios'
import type { AxiosError } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './errors'
import { api } from './http'
import { request } from './request'
import { _resetSesionParaPruebas, onSesionExpirada } from './session'

function error401(config: object, detail: string): AxiosError {
  return new axios.AxiosError('401', 'ERR_BAD_REQUEST', config as never, undefined, {
    status: 401,
    statusText: '',
    headers: {},
    config: config as never,
    data: { title: 'No autenticado', detail },
  })
}

afterEach(() => {
  _resetSesionParaPruebas()
  vi.restoreAllMocks()
})

describe('request', () => {
  it('convierte un error de ProblemDetails en ApiError', async () => {
    const error = new axios.AxiosError(
      'Request failed',
      'ERR_BAD_RESPONSE',
      undefined,
      undefined,
      {
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: {} as never,
        data: {
          title: 'Datos inválidos',
          detail: 'Uno o más campos no son válidos.',
          errors: { nombre: ['Requerido'] },
        },
      },
    )
    vi.spyOn(api, 'request').mockRejectedValue(error)

    const rechazo = request({ url: '/x' })
    await expect(rechazo).rejects.toBeInstanceOf(ApiError)
    await expect(rechazo).rejects.toMatchObject({
      status: 400,
      message: 'Uno o más campos no son válidos.',
      errors: { nombre: ['Requerido'] },
    })
  })

  it('un 204 devuelve undefined', async () => {
    vi.spyOn(api, 'request').mockResolvedValue({ status: 204, data: undefined } as never)
    await expect(request({ url: '/x', method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('un 401 de un endpoint protegido notifica sesión expirada (para ir a login)', async () => {
    const expirada = vi.fn()
    onSesionExpirada(expirada)
    vi.spyOn(api, 'request').mockRejectedValue(
      error401({ url: '/productos/1/expediente' }, 'Sin sesión activa.'),
    )

    await expect(request({ url: '/productos/1/expediente' })).rejects.toMatchObject({
      status: 401,
    })
    expect(expirada).toHaveBeenCalledTimes(1)
  })

  it('un 401 de /auth/login NO notifica sesión expirada', async () => {
    const expirada = vi.fn()
    onSesionExpirada(expirada)
    vi.spyOn(api, 'request').mockRejectedValue(
      error401({ url: '/auth/login' }, 'Correo o contraseña incorrectos'),
    )

    await expect(
      request({ url: '/auth/login', method: 'POST' }),
    ).rejects.toMatchObject({ status: 401 })
    expect(expirada).not.toHaveBeenCalled()
  })
})
