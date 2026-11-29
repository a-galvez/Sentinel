import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FormularioEditarProducto } from './FormularioEditarProducto'

const base = {
  nombreInicial: 'Paracetamol 500 mg',
  onCancelar: () => {},
}

describe('FormularioEditarProducto', () => {
  it('envía el nombre sin espacios sobrantes', async () => {
    const guardar = vi.fn().mockResolvedValue(undefined)
    const usuario = userEvent.setup()
    render(<FormularioEditarProducto {...base} onGuardar={guardar} />)

    const input = screen.getByLabelText('Nombre')
    await usuario.clear(input)
    await usuario.type(input, '  Ibuprofeno 400 mg  ')

    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(guardar).toHaveBeenCalledWith('Ibuprofeno 400 mg'))
  })

  it('no envía nada si el nombre queda vacío', async () => {
    const guardar = vi.fn()
    const usuario = userEvent.setup()
    render(<FormularioEditarProducto {...base} onGuardar={guardar} />)

    await usuario.clear(screen.getByLabelText('Nombre'))
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('El nombre no puede estar vacío.')).toBeInTheDocument()
    expect(guardar).not.toHaveBeenCalled()
  })
})
