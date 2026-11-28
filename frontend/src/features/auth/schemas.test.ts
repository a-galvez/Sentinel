import { describe, expect, it } from 'vitest'
import { loginFormSchema, registroFormSchema } from './schemas'

const base = {
  nombreEmpresa: 'Mi Empresa',
  nombre: 'Ana',
  correo: 'ana@example.com',
  password: 'secreta123',
  confirmarPassword: 'secreta123',
}

describe('registroFormSchema', () => {
  it('acepta datos válidos', () => {
    expect(registroFormSchema.safeParse(base).success).toBe(true)
  })

  it('rechaza contraseñas distintas con el error en confirmarPassword', () => {
    const r = registroFormSchema.safeParse({ ...base, confirmarPassword: 'otra12345' })
    expect(r.success).toBe(false)
    if (!r.success) {
      const campos = r.error.issues.map((i) => i.path.join('.'))
      expect(campos).toContain('confirmarPassword')
    }
  })

  it('rechaza contraseña menor de 8 caracteres', () => {
    const r = registroFormSchema.safeParse({
      ...base,
      password: 'corta',
      confirmarPassword: 'corta',
    })
    expect(r.success).toBe(false)
  })
})

describe('loginFormSchema', () => {
  it('rechaza correo inválido', () => {
    expect(loginFormSchema.safeParse({ correo: 'no-es-correo', password: 'x' }).success).toBe(false)
  })

  it('acepta correo válido', () => {
    expect(loginFormSchema.safeParse({ correo: 'a@b.com', password: 'x' }).success).toBe(true)
  })
})
