import { useState } from 'react'
import type { ReactElement, SubmitEventHandler } from 'react'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import type { EstadoCatalogoItem } from '../schemas'

type Props = {
  q: string
  estado: string
  estados: EstadoCatalogoItem[]
  onCambiar: (filtros: { q: string; estado: string }) => void
}

// Los filtros se aplican al enviar el formulario (no en cada tecla), para no
// disparar una petición por carácter.
export function FiltrosProductos({ q, estado, estados, onCambiar }: Props): ReactElement {
  const [busqueda, setBusqueda] = useState(q)
  const [estadoActual, setEstadoActual] = useState(estado)

  // En React 19 el tipo de onSubmit es SubmitEventHandler; FormEvent está deprecado.
  const aplicar: SubmitEventHandler<HTMLFormElement> = (evento) => {
    evento.preventDefault()
    onCambiar({ q: busqueda.trim(), estado: estadoActual })
  }

  const limpiar = () => {
    setBusqueda('')
    setEstadoActual('')
    onCambiar({ q: '', estado: '' })
  }

  return (
    <form
      onSubmit={aplicar}
      className="flex flex-wrap items-end gap-3 rounded-md border border-slate-200 bg-white p-3"
    >
      <div className="min-w-55 flex-1">
        <Input
          label="Buscar"
          placeholder="Nombre o número de registro"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
      </div>
      <div className="w-52">
        <Select
          label="Estado"
          value={estadoActual}
          onChange={(evento) => setEstadoActual(evento.target.value)}
        >
          <option value="">Todos</option>
          {estados.map((opcion) => (
            <option key={opcion.codigo} value={opcion.codigo}>
              {opcion.nombre}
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
