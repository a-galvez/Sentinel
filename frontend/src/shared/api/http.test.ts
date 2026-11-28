import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { AxiosError } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './http'
import {
  _resetSesionParaPruebas,
  _setAdapterRefreshParaPruebas,
  onSesionExpirada,
} from './session'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './tokens'

type Solicitud = { url: string; authorization: string | undefined }

function respuesta(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse {
  return { data, status, statusText: '', headers: {}, config }
}

function error401(config: InternalAxiosRequestConfig): AxiosError {
  return new AxiosError(
    'No autenticado',
    'ERR_BAD_REQUEST',
    config,
    undefined,
    respuesta(config, 401, {}),
  )
}

function headerAuth(config: InternalAxiosRequestConfig): string | undefined {
  const conGet = config.headers as { get?: (name: string) => unknown }
  if (typeof conGet.get === 'function') {
    const valor = conGet.get('Authorization')
    if (typeof valor === 'string') return valor
  }
  const plano = config.headers as unknown as Record<string, unknown>
  const directo = plano.Authorization ?? plano.authorization
  return typeof directo === 'string' ? directo : undefined
}

beforeEach(() => {
  localStorage.clear()
  clearTokens()
  _resetSesionParaPruebas()
})

afterEach(() => {
  clearTokens()
  localStorage.clear()
  _resetSesionParaPruebas()
  vi.restoreAllMocks()
})

describe('interceptor de autenticación', () => {
  it('tres 401 simultáneos provocan un solo refresh y se reintentan con el token nuevo', async () => {
    setTokens({ accessToken: 'viejo', refreshToken: 'ref-1' })

    const solicitudes: Solicitud[] = []
    let refrescos = 0

    const adapter: AxiosAdapter = async (config) => {
      const url = config.url ?? ''
      const authorization = headerAuth(config)
      solicitudes.push({ url, authorization })

      if (url.endsWith('/auth/refresh')) {
        refrescos += 1
        await new Promise((r) => setTimeout(r, 10))
        return respuesta(config, 200, { accessToken: 'nuevo', refreshToken: 'ref-2' })
      }

      if (authorization === 'Bearer nuevo') {
        return respuesta(config, 200, { url })
      }

      throw error401(config)
    }

    _setAdapterRefreshParaPruebas(adapter)

    const pedir = () => api.request({ url: '/auth/me', adapter })

    const resultados = await Promise.all([pedir(), pedir(), pedir()])

    expect(resultados).toHaveLength(3)
    expect(refrescos).toBe(1)
    expect(getAccessToken()).toBe('nuevo')
    expect(getRefreshToken()).toBe('ref-2')

    const reintentos = solicitudes.filter(
      (s) => s.url.endsWith('/auth/me') && s.authorization === 'Bearer nuevo',
    )
    expect(reintentos).toHaveLength(3)
  })

  it('si el refresh falla limpia tokens e invoca onSesionExpirada', async () => {
    setTokens({ accessToken: 'viejo', refreshToken: 'ref-bueno' })
    const expirada = vi.fn()
    onSesionExpirada(expirada)

    const adapter: AxiosAdapter = async (config) => {
      if (config.url?.endsWith('/auth/refresh')) {
        return respuesta(config, 200, {}) // forma inválida => refrescarTokens rechaza
      }
      throw error401(config)
    }

    _setAdapterRefreshParaPruebas(adapter)

    await expect(
      api.request({ url: '/auth/me', adapter }),
    ).rejects.toBeInstanceOf(AxiosError)

    expect(expirada).toHaveBeenCalledTimes(1)
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('un 401 de /auth/login no dispara refresh', async () => {
    setTokens({ accessToken: 'viejo', refreshToken: 'ref-1' })

    let refrescos = 0
    const adapter: AxiosAdapter = async (config) => {
      if (config.url?.endsWith('/auth/refresh')) {
        refrescos += 1
      }
      throw error401(config)
    }

    _setAdapterRefreshParaPruebas(adapter)

    await expect(
      api.request({ url: '/auth/login', method: 'POST', adapter }),
    ).rejects.toBeInstanceOf(AxiosError)
    expect(refrescos).toBe(0)
  })
})
