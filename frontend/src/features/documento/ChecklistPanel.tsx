import { useState } from 'react'
import type { ReactElement } from 'react'
import { ApiError } from '@/shared/api/errors'
import { useFetch } from '@/shared/api/useFetch'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import type { ColumnaTabla } from '@/shared/ui/Table'
import { actualizarRequisito, registrarEmision, urlChecklist } from './api'
import { checklistSchema } from './schemas'
import type { Checklist, Documento, DocumentoOrigen, EmisionForm, RequisitoChecklist } from './schemas'
import { FormularioEmision } from './FormularioEmision'

export function ChecklistPanel({
  origen,
  id,
  soloLectura = false,
  onEmision,
}: {
  origen: DocumentoOrigen
  id: string
  soloLectura?: boolean
  onEmision?: (documento: Documento) => void
}): ReactElement {
  const { data, loading, error, reload } = useFetch<Checklist>(urlChecklist(origen, id), checklistSchema)
  const [guardando, setGuardando] = useState<string | null>(null)
  const [errorFila, setErrorFila] = useState<string | null>(null)
  const [bloqueado, setBloqueado] = useState(false)

  if (!data) {
    if (error) {
      return (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="text-sm text-ink-soft">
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

    if (loading) {
      return (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <Spinner />
        </div>
      )
    }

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

  async function guardarEmision(datos: EmisionForm): Promise<void> {
    const actualizado = await registrarEmision(origen, id, datos)
    setBloqueado(true)
    onEmision?.(actualizado)
    reload()
  }

  const columnas: ColumnaTabla<(typeof filas)[number]>[] = [
    { clave: 'orden', titulo: '#', render: (r) => r.numero, className: 'w-10 tabular-nums' },
    {
      clave: 'requisito',
      titulo: 'Requisito',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.descripcion}</p>
          <p className="text-xs text-ink-soft">
            {r.tipoRequisito === 'Accion' ? 'Acción' : r.tipoRequisito}
          </p>
        </div>
      ),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (r) => (
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand-600"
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
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">
            Checklist
          </h2>
          <p className="text-sm text-ink-soft">
            {tipoDocumento.nombre} ({tipoDocumento.codigo}) · Origen: {data.origen}
          </p>
        </div>
        <p className="rounded-full bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-700">
          {avance.cumplidos} de {avance.total} · {avance.porcentaje} %
        </p>
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-brand-50"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={avance.porcentaje}
        aria-label="Avance del checklist"
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-[width] duration-300"
          style={{ width: `${Math.min(100, Math.max(0, avance.porcentaje))}%` }}
        />
      </div>

      {/* TODO(P4): el aviso de bloqueo se mostrará cuando se integre `bloqueo.faltantes`. */}
      {completo && !lectura && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-3.5">
          <p className="mb-3 text-sm text-brand-800">
            Requisitos cumplidos. Registra la emisión cuando ARSA entregue el documento.
          </p>
          <FormularioEmision textoGuardar="Registrar emisión" onGuardar={guardarEmision} />
        </div>
      )}

      {lectura && (
        <p className="rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink-soft">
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
