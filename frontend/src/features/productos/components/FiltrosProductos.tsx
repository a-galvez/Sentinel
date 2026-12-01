import type { ReactElement } from 'react'
import { FiltrosListado } from '@/shared/ui/FiltrosListado'
import type { FiltrosListado as Filtros, OpcionFiltro } from '@/shared/ui/FiltrosListado'
import type { EstadoCatalogoItem } from '../schemas'

type Props = {
  q: string
  estado: string
  estados: EstadoCatalogoItem[]
  onCambiar: (filtros: Filtros) => void
}

const OPCION_TODOS: OpcionFiltro = { valor: '', texto: 'Todos' }

// Los filtros se aplican al enviar el formulario (no en cada tecla), para no
// disparar una petición por carácter.
export function FiltrosProductos({ q, estado, estados, onCambiar }: Props): ReactElement {
  const opciones: OpcionFiltro[] = [
    OPCION_TODOS,
    ...estados.map((opcion) => ({ valor: opcion.codigo, texto: opcion.nombre })),
  ]

  return (
    <FiltrosListado
      filtros={{ q, estado }}
      opcionesEstado={opciones}
      labelBusqueda="Buscar"
      placeholderBusqueda="Nombre o número de registro"
      onCambiar={onCambiar}
    />
  )
}
