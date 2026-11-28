import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { clearTokens, getAccessToken } from './tokens'
import { refrescarTokens, notificarSesionExpirada } from './session'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1',
})

type Reintentable = InternalAxiosRequestConfig & { _reintento?: boolean }

// Endpoints públicos: su 401 NO debe disparar refresh.
const PUBLICAS = [/\/auth\/login\b/, /\/auth\/registro\b/, /\/auth\/refresh\b/, /\/auth\/logout\b/]

function esPublica(url: string | undefined): boolean {
  if (!url) return false
  return PUBLICAS.some((re) => re.test(url))
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as Reintentable | undefined
    const status = error.response?.status

    if (
      status !== 401 ||
      !original ||
      original._reintento ||
      esPublica(original.url)
    ) {
      return Promise.reject(error)
    }

    original._reintento = true

    try {
      await refrescarTokens()
    } catch {
      clearTokens()
      notificarSesionExpirada()
      return Promise.reject(error)
    }

    return api.request(original)
  },
)
