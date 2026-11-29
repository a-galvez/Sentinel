import { afterEach, describe, expect, it } from 'vitest'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './tokens'

afterEach(() => {
  clearTokens()
  localStorage.clear()
})

describe('tokens', () => {
  it('guarda el access token solo en memoria', () => {
    setTokens({ accessToken: 'acc', refreshToken: 'ref' })

    expect(getAccessToken()).toBe('acc')
    expect(getRefreshToken()).toBe('ref')
    expect(localStorage.getItem('sentinel.refreshToken')).toBe('ref')

    // El access token no debe aparecer en ningún lado de localStorage.
    const volcado = JSON.stringify({ ...localStorage })
    expect(volcado).not.toContain('acc')
  })

  it('clearTokens borra memoria y localStorage', () => {
    setTokens({ accessToken: 'acc', refreshToken: 'ref' })
    clearTokens()

    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(localStorage.getItem('sentinel.refreshToken')).toBeNull()
  })
})
