import { useState } from 'react'
import type { ReactElement, SubmitEventHandler } from 'react'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'

export type OpcionFiltro = {
  valor: string
  texto: string
}

export type FiltrosListado = {
  q: string
  estado: string
}

type Props = {
  filtros: FiltrosListado
  // Opciones del selector de estado. La primera suele ser "todos".
  opcionesEstado: OpcionFiltro[]
  // Etiqueta del campo de búsqueda y el placeholder.
  labelBusqueda: string
  placeholderBusqueda: string
  onCambiar: (filtros: FiltrosListado) => void
}

// Filtros de listado reutilizables: búsqueda por texto + selector de estado.
// Aplica al enviar el formulario (no por tecla) para no disparar una petición
// por carácter; mantiene los valores en estado local.
export function FiltrosListado({
  filtros,
  opcionesEstado,
  labelBusqueda,
  placeholderBusqueda,
  onCambiar,
}: Props): ReactElement {
  const [busqueda, setBusqueda] = useState(filtros.q)
  const [estado, setEstado] = useState(filtros.estado)

  // Si el padre reinicia los filtros (p. ej. tras crear un registro), refleja el
  // nuevo valor en el estado local. Patrón "guardar previo" de React para evitar
  // un efecto de sincronización que dispare renders en cascada.
  const [previos, setPrevios] = useState(filtros)
  if (filtros.q !== previos.q || filtros.estado !== previos.estado) {
    setPrevios(filtros)
    setBusqueda(filtros.q)
    setEstado(filtros.estado)
  }

  // En React 19 el tipo de onSubmit es SubmitEventHandler; FormEvent está deprecado.
  const aplicar: SubmitEventHandler<HTMLFormElement> = (evento) => {
    evento.preventDefault()
    onCambiar({ q: busqueda.trim(), estado })
  }

  const limpiar = () => {
    setBusqueda('')
    setEstado('')
    onCambiar({ q: '', estado: '' })
  }

  return (
    <form
      onSubmit={aplicar}
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft"
    >
      <div className="min-w-55 flex-1">
        <Input
          label={labelBusqueda}
          placeholder={placeholderBusqueda}
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
      </div>
      <div className="w-52">
        <Select
          label="Estado"
          value={estado}
          onChange={(evento) => setEstado(evento.target.value)}
        >
          {opcionesEstado.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.texto}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex gap-2">
        <Button type="submit">Buscar</Button>
        <Button type="button" variant="secondary" onClick={limpiar}>
          Limpiar
        </Button>
      </div>
    </form>
  )
}
