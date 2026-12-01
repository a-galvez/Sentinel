import axios from 'axios'
import type { AxiosAdapter } from 'axios'
import { getRefreshToken, setTokens } from './tokens'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5186/api/v1'

// Instancia SIN interceptores: el refresh no debe disparar otro refresh (bucle).
const refresco = axios.create({ baseURL: BASE_URL })

let enCurso: Promise<void> | null = null

// Solo para tests: permite que el refresh use el adapter falso.
let adapterPruebas: AxiosAdapter | undefined

export function _setAdapterRefreshParaPruebas(adapter: AxiosAdapter | undefined): void {
  adapterPruebas = adapter
}

// Promesa compartida: N peticiones 401 concurrentes (o StrictMode) => 1 solo refresh.
// El refresh token rota, así que nunca debe usarse dos veces.
export function refrescarTokens(): Promise<void> {
  if (enCurso) return enCurso

  enCurso = (async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      throw new Error('Sin refresh token')
    }

    const res = await refresco.post(
      '/auth/refresh',
      { refreshToken },
      { adapter: adapterPruebas },
    )
    const data = res.data as { accessToken?: unknown; refreshToken?: unknown }
    if (typeof data?.accessToken !== 'string' || typeof data?.refreshToken !== 'string') {
      throw new Error('Respuesta de refresh con formato inesperado')
    }

    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
  })().finally(() => {
    enCurso = null
  })

  return enCurso
}

type Callback = () => void

// Lista de suscriptores: varios consumidores (y StrictMode, que monta dos veces)
// pueden registrar su callback sin pisarse entre sí.
const alExpirar = new Set<Callback>()

// Devuelve una función para desuscribirse (útil en el cleanup de un efecto).
export function onSesionExpirada(callback: Callback): () => void {
  alExpirar.add(callback)
  return () => alExpirar.delete(callback)
}

export function notificarSesionExpirada(): void {
  for (const cb of alExpirar) cb()
}

// Solo para tests: olvida el refresh en curso y los suscriptores.
export function _resetSesionParaPruebas(): void {
  enCurso = null
  alExpirar.clear()
  adapterPruebas = undefined
}
