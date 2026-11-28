import { request } from '@/shared/api/request'
import { sesionSchema, usuarioActualSchema } from './schemas'
import type { LoginForm, RegistroForm, Sesion, UsuarioActual } from './schemas'

// DTOs del backend en camelCase (confirmado en /openapi/v1.json).
type LoginPayload = { correo: string; password: string }
type RegistroPayload = {
  nombreEmpresa: string
  nombre: string
  correo: string
  password: string
}

function aPayloadLogin(data: LoginForm): LoginPayload {
  return { correo: data.correo, password: data.password }
}

function aPayloadRegistro(data: RegistroForm): RegistroPayload {
  // confirmarPassword NO se envía.
  return {
    nombreEmpresa: data.nombreEmpresa,
    nombre: data.nombre,
    correo: data.correo,
    password: data.password,
  }
}

export function login(data: LoginForm): Promise<Sesion> {
  return request<Sesion>(
    { url: '/auth/login', method: 'POST', data: aPayloadLogin(data) },
    sesionSchema,
  )
}

export function registro(data: RegistroForm): Promise<Sesion> {
  return request<Sesion>(
    { url: '/auth/registro', method: 'POST', data: aPayloadRegistro(data) },
    sesionSchema,
  )
}

export function me(): Promise<UsuarioActual> {
  return request<UsuarioActual>({ url: '/auth/me', method: 'GET' }, usuarioActualSchema)
}

export function logout(refreshToken: string): Promise<void> {
  return request<void>({
    url: '/auth/logout',
    method: 'POST',
    data: { refreshToken },
  })
}
