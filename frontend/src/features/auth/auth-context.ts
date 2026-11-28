import { createContext } from 'react'
import type { Context } from 'react'
import type { LoginForm, RegistroForm, UsuarioActual } from './schemas'

export type EstadoAuth = 'cargando' | 'autenticado' | 'anonimo'

export type AuthContextValue = {
  estado: EstadoAuth
  usuario: UsuarioActual | null
  login: (data: LoginForm) => Promise<void>
  registro: (data: RegistroForm) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext: Context<AuthContextValue | null> =
  createContext<AuthContextValue | null>(null)
