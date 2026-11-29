import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'

describe('Modal', () => {
  it('no pinta nada cuando está cerrado', () => {
    render(
      <Modal abierto={false} titulo="Nuevo producto" onCerrar={() => {}}>
        <p>Contenido</p>
      </Modal>,
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Contenido')).toBeNull()
  })

  it('muestra título y contenido cuando está abierto', () => {
    render(
      <Modal abierto titulo="Nuevo producto" onCerrar={() => {}}>
        <p>Contenido</p>
      </Modal>,
    )
    expect(screen.getByRole('dialog', { name: 'Nuevo producto' })).toBeInTheDocument()
    expect(screen.getByText('Contenido')).toBeInTheDocument()
  })

  it('cierra con la tecla Escape', async () => {
    const cerrar = vi.fn()
    const usuario = userEvent.setup()
    render(
      <Modal abierto titulo="Nuevo producto" onCerrar={cerrar}>
        <p>Contenido</p>
      </Modal>,
    )

    await usuario.keyboard('{Escape}')

    expect(cerrar).toHaveBeenCalled()
  })

  it('cierra con el botón de cerrar', async () => {
    const cerrar = vi.fn()
    const usuario = userEvent.setup()
    render(
      <Modal abierto titulo="Nuevo producto" onCerrar={cerrar}>
        <p>Contenido</p>
      </Modal>,
    )

    await usuario.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(cerrar).toHaveBeenCalled()
  })
})
