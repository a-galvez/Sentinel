import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'
import type { ZodType } from 'zod'
import { ApiError } from './errors'
import { api } from './http'
import { notificarSesionExpirada } from './session'

// Rutas de autenticación: su 401 es un resultado esperado (credenciales
// incorrectas, refresh vencido) y NO debe cerrar la sesión global.
const RUTAS_AUTH = [/\/auth\/login\b/, /\/auth\/registro\b/, /\/auth\/refresh\b/, /\/auth\/logout\b/]

function esRutaAuth(url: string | undefined): boolean {
  if (!url) return false
  return RUTAS_AUTH.some((re) => re.test(url))
}


type ProblemDetails = {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

const MENSAJE_GENERICO = 'No se pudo conectar con el servidor.'

export async function request<T>(
  config: AxiosRequestConfig,
  schema?: ZodType<T>,
): Promise<T> {
  try {
    const res = await api.request(config)

    if (schema) {
      const parsed = schema.safeParse(res.data)
      if (!parsed.success) {
        throw new ApiError(0, 'Respuesta con formato inesperado')
      }
      return parsed.data
    }

    return res.data as T
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (axios.isAxiosError<ProblemDetails>(err)) {
      const problem = err.response?.data
      const status = err.response?.status ?? 0

      // 401 de un endpoint protegido: la sesión ya no sirve. Avisamos al
      // AuthProvider para que limpie el estado y navegue a /login, sin
      // depender de que cada página lo maneje por su cuenta.
      if (status === 401 && !esRutaAuth(config.url)) {
        notificarSesionExpirada()
      }

      const mensaje =
        problem?.detail ??
        problem?.title ??
        (err.response ? 'Ocurrió un error inesperado.' : MENSAJE_GENERICO)
      throw new ApiError(status, mensaje, problem?.errors)
    }
    throw err
  }
}
