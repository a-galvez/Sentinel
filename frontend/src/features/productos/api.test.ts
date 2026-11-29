import { describe, expect, it } from 'vitest'
import { urlListado, urlProducto } from './api'

describe('urlListado', () => {
  it('incluye siempre la paginación', () => {
    expect(urlListado({ pagina: 1, tamanoPagina: 20 })).toBe(
      '/productos?pagina=1&tamanoPagina=20',
    )
  })

  it('omite los filtros vacíos', () => {
    expect(urlListado({ q: '', estado: '', pagina: 2, tamanoPagina: 10 })).toBe(
      '/productos?pagina=2&tamanoPagina=10',
    )
  })

  it('incluye y codifica la búsqueda y el estado', () => {
    const url = urlListado({
      q: 'paracetamol 500',
      estado: 'PorVencer',
      pagina: 1,
      tamanoPagina: 20,
    })
    expect(url).toBe('/productos?q=paracetamol+500&estado=PorVencer&pagina=1&tamanoPagina=20')
  })
})

describe('urlProducto', () => {
  it('arma la ruta del detalle', () => {
    expect(urlProducto('abc-123')).toBe('/productos/abc-123')
  })
})
