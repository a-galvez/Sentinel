import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { navigate } from '@/app/router/types'
import { clearTokens, getRefreshToken, setTokens } from '@/shared/api/tokens'
import { onSesionExpirada, refrescarTokens } from '@/shared/api/session'
import * as authApi from './api'
import { AuthContext } from './auth-context'
import type { AuthContextValue, EstadoAuth } from './auth-context'
import type { LoginForm, RegistroForm, UsuarioActual } from './schemas'

export function AuthProvider({ children }: { children: ReactNode }): ReactElement {
  const [estado, setEstado] = useState<EstadoAuth>('cargando')
  const [usuario, setUsuario] = useState<UsuarioActual | null>(null)

  const irAAnonimo = useCallback(() => {
    clearTokens()
    setUsuario(null)
    setEstado('anonimo')
  }, [])

  // Restaurar sesión al montar. StrictMode ejecuta esto dos veces:
  // refrescarTokens comparte la promesa, así que el refresh token no se rota dos veces.
  useEffect(() => {
    let vivo = true

    async function restaurar(): Promise<void> {
      if (!getRefreshToken()) {
        if (vivo) setEstado('anonimo')
        return
      }
      try {
        await refrescarTokens()
        const actual = await authApi.me()
        if (vivo) {
          setUsuario(actual)
          setEstado('autenticado')
        }
      } catch {
        clearTokens()
        if (vivo) {
          setUsuario(null)
          setEstado('anonimo')
        }
      }
    }

    void restaurar()
    return () => {
      vivo = false
    }
  }, [])

  // El interceptor (y request) avisan cuando la sesión deja de ser válida.
  useEffect(() => {
    return onSesionExpirada(() => {
      irAAnonimo()
      navigate('/login')
    })
  }, [irAAnonimo])

  const login = useCallback(async (data: LoginForm): Promise<void> => {
    const sesion = await authApi.login(data)
    setTokens(sesion.tokens)
    setUsuario(sesion.usuario)
    setEstado('autenticado')
    navigate('/')
  }, [])

  const registro = useCallback(async (data: RegistroForm): Promise<void> => {
    const sesion = await authApi.registro(data)
    setTokens(sesion.tokens)
    setUsuario(sesion.usuario)
    setEstado('autenticado')
    navigate('/')
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken)
      } catch {
        // logout es idempotente: ignoramos errores de red/401.
      }
    }
    irAAnonimo()
    navigate('/login')
  }, [irAAnonimo])

  const value = useMemo<AuthContextValue>(
    () => ({ estado, usuario, login, registro, logout }),
    [estado, usuario, login, registro, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
