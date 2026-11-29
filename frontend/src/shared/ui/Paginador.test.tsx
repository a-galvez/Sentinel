import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Paginador } from './Paginador'

describe('Paginador', () => {
  it('no se pinta si no hay resultados', () => {
    const { container } = render(
      <Paginador pagina={1} tamanoPagina={20} total={0} onCambiarPagina={() => {}} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('calcula el rango y el total de páginas', () => {
    render(<Paginador pagina={1} tamanoPagina={20} total={45} onCambiarPagina={() => {}} />)

    expect(screen.getByText(/Mostrando 1–20 de 45/)).toBeInTheDocument()
    expect(screen.getByText(/Página 1 de 3/)).toBeInTheDocument()
  })

  it('deshabilita «Anterior» en la primera página', () => {
    render(<Paginador pagina={1} tamanoPagina={20} total={45} onCambiarPagina={() => {}} />)
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  })

  it('deshabilita «Siguiente» en la última página', () => {
    render(<Paginador pagina={3} tamanoPagina={20} total={45} onCambiarPagina={() => {}} />)
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })

  it('avisa la página pedida al pulsar «Siguiente»', async () => {
    const cambiar = vi.fn()
    const usuario = userEvent.setup()
    render(<Paginador pagina={1} tamanoPagina={20} total={45} onCambiarPagina={cambiar} />)

    await usuario.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(cambiar).toHaveBeenCalledWith(2)
  })
})
