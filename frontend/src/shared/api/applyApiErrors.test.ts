
import type { UseFormSetError } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { applyApiErrors } from './applyApiErrors'
import { ApiError, mensajeErrorBackend } from './errors'

type Campos = { nombre: string; ubicacion: string }

function crearSetError() {
  const llamadas: Array<[string, { message: string }]> = []
  const setError = vi.fn((campo: string, error: { message: string }) => {
    llamadas.push([campo, error])
  }) as unknown as UseFormSetError<Campos>
  return { setError, llamadas }
}

describe('applyApiErrors', () => {
  it('pinta cada error de FluentValidation en su campo (PascalCase -> camelCase)', () => {
    const { setError, llamadas } = crearSetError()

    applyApiErrors<Campos>(
      new ApiError(400, 'Datos inválidos', {
        Nombre: ['El nombre es obligatorio.'],
        Ubicacion: ['La ubicación es obligatoria.'],
      }),
      setError,
      ['nombre', 'ubicacion'],
    )

    expect(llamadas).toEqual([
      ['nombre', { message: 'El nombre es obligatorio.' }],
      ['ubicacion', { message: 'La ubicación es obligatoria.' }],
    ])
  })

  it('agrupa en root los campos que el formulario no conoce (huérfanos)', () => {
    const { setError, llamadas } = crearSetError()

    applyApiErrors<Campos>(
      new ApiError(400, 'Datos inválidos', {
        Nombre: ['El nombre es obligatorio.'],
        CampoInexistente: ['Mensaje que no debe perderse.'],
      }),
      setError,
      ['nombre', 'ubicacion'],
    )

    expect(llamadas).toContainEqual(['nombre', { message: 'El nombre es obligatorio.' }])
    expect(llamadas).toContainEqual([
      'root',
      { message: 'Mensaje que no debe perderse.' },
    ])
  })

  it('sin lista de campos aplica todo al campo (comportamiento previo)', () => {
    const { setError, llamadas } = crearSetError()

    applyApiErrors<Campos>(
      new ApiError(400, 'Datos inválidos', { Nombre: ['Requerido'] }),
      setError,
    )

    expect(llamadas).toEqual([['nombre', { message: 'Requerido' }]])
  })

  it('sin errors cae al mensaje general en root', () => {
    const { setError, llamadas } = crearSetError()

    applyApiErrors<Campos>(new ApiError(500, 'Error interno'), setError, ['nombre'])

    expect(llamadas).toEqual([['root', { message: 'Error interno' }]])
  })
})

describe('mensajeErrorBackend', () => {
  it('une el mensaje general con cada error de campo', () => {
    const error = new ApiError(400, 'Datos inválidos', {
      Nombre: ['El nombre es obligatorio.', 'Mínimo 3 caracteres.'],
      Ubicacion: ['La ubicación es obligatoria.'],
    })

    expect(mensajeErrorBackend(error)).toBe(
      'Datos inválidos | El nombre es obligatorio. | Mínimo 3 caracteres. | La ubicación es obligatoria.',
    )
  })

  it('sin errors devuelve solo el mensaje general', () => {
    expect(mensajeErrorBackend(new ApiError(409, 'Ya existe'))).toBe('Ya existe')
  })

  it('para errores no ApiError devuelve el mensaje genérico', () => {
    expect(mensajeErrorBackend(new Error('boom'))).toBe(
      'No se pudo conectar con el servidor.',
    )
  })
})
