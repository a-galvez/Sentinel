import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Table } from './Table'
import type { ColumnaTabla } from './Table'

type Fila = { id: string; nombre: string }

const columnas: ColumnaTabla<Fila>[] = [
  { clave: 'nombre', titulo: 'Nombre', render: (fila) => fila.nombre },
]

describe('Table', () => {
  it('pinta encabezados y celdas', () => {
    render(
      <Table
        columnas={columnas}
        filas={[{ id: '1', nombre: 'Uno' }]}
        claveDe={(fila) => fila.id}
      />,
    )

    expect(screen.getByRole('columnheader', { name: 'Nombre' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Uno' })).toBeInTheDocument()
  })

  it('muestra el texto vacío cuando no hay filas', () => {
    render(
      <Table columnas={columnas} filas={[]} claveDe={(fila) => fila.id} vacio="Nada aquí" />,
    )

    expect(screen.getByText('Nada aquí')).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })
})
