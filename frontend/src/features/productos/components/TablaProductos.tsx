import type { ReactElement } from 'react'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import { formatearFecha } from '@/shared/lib/fechas'
import { Table } from '@/shared/ui/Table'
import type { ColumnaTabla } from '@/shared/ui/Table'
import type { Producto } from '../schemas'

type Props = { productos: Producto[] }

// Puente entre el dominio y la tabla genérica: aquí sí sabemos qué es un producto.
export function TablaProductos({ productos }: Props): ReactElement {
  const columnas: ColumnaTabla<Producto>[] = [
    {
      clave: 'nombre',
      titulo: 'Producto',
      render: (producto) => (
        <a
          href={`#/productos/${producto.productoId}`}
          className="font-semibold text-brand-700 transition-colors hover:text-brand-800 hover:underline"
        >
          {producto.nombre}
        </a>
      ),
    },
    {
      clave: 'categoria',
      titulo: 'Categoría',
      render: (producto) => producto.categoria.nombre,
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (producto) =>
        producto.registro ? (
          <EstadoBadge estado={producto.registro.estado} />
        ) : (
          <span className="text-xs text-ink-soft">Sin registro</span>
        ),
    },
    {
      clave: 'numero',
      titulo: 'Número',
      render: (producto) => producto.registro?.numero ?? '—',
    },
    {
      clave: 'vencimiento',
      titulo: 'Vencimiento',
      render: (producto) =>
        producto.registro?.fechaVencimiento
          ? formatearFecha(producto.registro.fechaVencimiento)
          : '—',
    },
    {
      clave: 'dias',
      titulo: 'Días',
      className: 'text-right',
      render: (producto) => producto.registro?.diasParaVencer ?? '—',
    },
  ]

  return (
    <Table
      columnas={columnas}
      filas={productos}
      claveDe={(producto) => producto.productoId}
      vacio="No hay productos todavía. Crea el primero con «Nuevo producto»."
    />
  )
}
