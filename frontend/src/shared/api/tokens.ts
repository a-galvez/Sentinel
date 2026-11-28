const CLAVE_REFRESH = 'sentinel.refreshToken'

// El access token vive SOLO en memoria: nunca toca localStorage.
let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(CLAVE_REFRESH)
  } catch {
    return null
  }
}

export function setTokens(tokens: { accessToken: string; refreshToken: string }): void {
  accessToken = tokens.accessToken
  try {
    localStorage.setItem(CLAVE_REFRESH, tokens.refreshToken)
  } catch {
    // Sin almacenamiento la sesión sigue viva en memoria hasta recargar.
  }
}

export function clearTokens(): void {
  accessToken = null
  try {
    localStorage.removeItem(CLAVE_REFRESH)
  } catch {
    // nada que limpiar
  }
}
