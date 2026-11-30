import { useState } from 'react'
import type { FormEvent, ReactElement } from 'react'
import { ApiError } from '@/shared/api/errors'
import { useFetch } from '@/shared/api/useFetch'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import type { ColumnaTabla } from '@/shared/ui/Table'
import { actualizarRequisito, registrarEmision, urlChecklist } from './api'
import type { DocumentoOrigen } from './DocumentoPanel'
import { checklistSchema } from './schemas'
import type { Checklist, RequisitoChecklist } from './schemas'

const SHADOW = 'shadow-[shadow:rgba(50,50,93,0.25)_0px_6px_12px_-2px,rgba(0,0,0,0.3)_0px_3px_7px_-3px]'

export function ChecklistPanel({
  origen,
  id,
  soloLectura = false,
}: {
  origen: DocumentoOrigen
  id: string
  soloLectura?: boolean
}): ReactElement {
  const { data, loading, error, reload } = useFetch<Checklist>(urlChecklist(origen, id), checklistSchema)
  const [guardando, setGuardando] = useState<string | null>(null)
  const [errorFila, setErrorFila] = useState<string | null>(null)
  const [guardandoEmision, setGuardandoEmision] = useState(false)
  const [errorEmision, setErrorEmision] = useState<string | null>(null)
  const [bloqueado, setBloqueado] = useState(false)

  if (!data) {
    if (error) {
      return (
        <div className={`rounded-lg bg-white p-5 ${SHADOW}`}>
          <p className="text-sm text-slate-700">
            {error.status === 404 ? 'Este documento no tiene checklist.' : error.message}
          </p>
          {error.status !== 404 && (
            <Button variant="secondary" className="mt-3" onClick={reload}>
              Reintentar
            </Button>
          )}
        </div>
      )
    }

    if (loading) return <div className={`rounded-lg bg-white p-5 ${SHADOW}`}><Spinner /></div>

    return <div />
  }

  const { avance, requisitos, tipoDocumento } = data
  const completo = avance.total > 0 && avance.cumplidos === avance.total
  const lectura = soloLectura || bloqueado
  // El backend puede mandar `orden` en 0 o repetido: numeramos por posición.
  const filas = requisitos.map((requisito, indice) => ({ ...requisito, numero: indice + 1 }))

  async function cambiarEstado(requisito: RequisitoChecklist): Promise<void> {
    const nuevo = requisito.estado === 'Cumplido' ? 'Pendiente' : 'Cumplido'
    setGuardando(requisito.checklistRequisitoId)
    setErrorFila(null)

    try {
      await actualizarRequisito(requisito.checklistRequisitoId, nuevo)
      reload()
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setBloqueado(true)
      setErrorFila(err instanceof ApiError ? err.message : 'No se pudo actualizar el requisito.')
    } finally {
      setGuardando(null)
    }
  }

  async function emitir(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    setGuardandoEmision(true)
    setErrorEmision(null)

    try {
      await registrarEmision(origen, id, {
        numero: String(datos.get('numero') ?? '').trim(),
        fechaEmision: String(datos.get('fechaEmision') ?? ''),
      })
      setBloqueado(true)
      reload()
    } catch (err) {
      setErrorEmision(err instanceof ApiError ? err.message : 'No se pudo registrar la emisión.')
    } finally {
      setGuardandoEmision(false)
    }
  }

  const columnas: ColumnaTabla<(typeof filas)[number]>[] = [
    { clave: 'orden', titulo: '#', render: (r) => r.numero, className: 'w-10 tabular-nums' },
    {
      clave: 'requisito',
      titulo: 'Requisito',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-800">{r.descripcion}</p>
          <p className="text-xs text-slate-500">
            {r.tipoRequisito === 'Accion' ? 'Acción' : r.tipoRequisito}
          </p>
        </div>
      ),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (r) => (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-teal-700"
            checked={r.estado === 'Cumplido'}
            disabled={lectura || guardando === r.checklistRequisitoId}
            onChange={() => void cambiarEstado(r)}
          />
          {r.estado === 'Cumplido' ? 'Cumplido' : 'Pendiente'}
        </label>
      ),
    },
  ]

  return (
    <section className={`flex flex-col gap-4 rounded-lg bg-white p-5 ${SHADOW}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-800">Checklist</h2>
          <p className="text-sm text-slate-500">
            {tipoDocumento.nombre} ({tipoDocumento.codigo}) · Origen: {data.origen}
          </p>
        </div>
        <p className="text-sm font-medium text-slate-700">
          {avance.cumplidos} de {avance.total} · {avance.porcentaje} %
        </p>
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={avance.porcentaje}
        aria-label="Avance del checklist"
      >
        <div className="h-full rounded-full bg-teal-700" style={{ width: `${Math.min(100, Math.max(0, avance.porcentaje))}%` }} />
      </div>

      {/* TODO(P4): el aviso de bloqueo se mostrará cuando se integre `bloqueo.faltantes`. */}
      {completo && !lectura && (
        <form
          onSubmit={emitir}
          className="flex flex-wrap items-end gap-2 rounded-md border border-green-200 bg-green-50 p-3"
        >
          <p className="w-full text-sm text-green-900">
            Requisitos cumplidos. Registra la emisión cuando ARSA entregue el documento.
          </p>
          <Input label="Número" name="numero" required />
          <Input label="Fecha de emisión" name="fechaEmision" type="date" required />
          <Button type="submit" disabled={guardandoEmision}>
            {guardandoEmision ? 'Guardando…' : 'Registrar emisión'}
          </Button>
          {errorEmision && <p className="w-full text-sm text-red-700">{errorEmision}</p>}
        </form>
      )}

      {lectura && (
        <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          El documento ya fue emitido: el checklist es de solo lectura.
        </p>
      )}

      {errorFila && <p className="text-sm text-red-600">{errorFila}</p>}

      <Table
        columnas={columnas}
        filas={filas}
        claveDe={(r) => r.checklistRequisitoId}
        vacio="El checklist no tiene requisitos."
      />
    </section>
  )
}
