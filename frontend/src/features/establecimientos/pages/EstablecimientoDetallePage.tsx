import { useState } from 'react'
import type { ReactElement } from 'react'
import { navigate } from '@/app/router/types'
import { ChecklistPanel } from '@/features/documento/ChecklistPanel'
import { DocumentoPanel } from '@/features/documento/DocumentoPanel'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { obtenerEstablecimiento } from '../api'
import { ConfirmarBaja } from '../components/ConfirmarBaja'
import { ResumenLicencia } from '../components/ResumenLicencia'
import { useSolicitud } from '../useSolicitud'

export function EstablecimientoDetallePage({
  id,
}: {
  id: string
}): ReactElement {
  const [confirmandoBaja, setConfirmandoBaja] = useState(false)
  const { data, loading, error, recargar } = useSolicitud(
    `establecimiento:${id}`,
    () => obtenerEstablecimiento(id),
  )

  if (error) {
    const noEncontrado = error.status === 404

    return (
      <section className="flex flex-col gap-4">
        <a
          href="#/establecimientos"
          className="text-sm font-medium text-teal-700 hover:underline"
        >
          ← Volver a establecimientos
        </a>

        <div
          role="alert"
          className="rounded-md border border-slate-200 border-l-4 border-l-red-400 bg-white p-4 text-sm text-slate-600"
        >
          <p className="font-medium text-red-700">
            {noEncontrado
              ? 'Establecimiento no encontrado'
              : 'No se pudo cargar el establecimiento'}
          </p>
          <p className="mt-1">
            {noEncontrado
              ? 'No existe, fue dado de baja o pertenece a otra empresa.'
              : error.message}
          </p>
          {!noEncontrado && (
            <Button
              type="button"
              variant="secondary"
              className="mt-3"
              onClick={recargar}
            >
              Reintentar
            </Button>
          )}
        </div>
      </section>
    )
  }

  if (!data) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <a
          href="#/establecimientos"
          className="text-sm font-medium text-teal-700 hover:underline"
        >
          ← Volver a establecimientos
        </a>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">{data.nombre}</h1>
            <p className="text-sm text-slate-500">{data.tipo.nombre}</p>
          </div>

          {!confirmandoBaja && (
            <Button
              type="button"
              variant="danger"
              onClick={() => setConfirmandoBaja(true)}
            >
              Dar de baja
            </Button>
          )}
        </div>
      </div>

      {confirmandoBaja && (
        <ConfirmarBaja
          id={data.establecimientoId}
          nombre={data.nombre}
          onCancelar={() => setConfirmandoBaja(false)}
          onEliminado={() => navigate('/establecimientos')}
        />
      )}

      <section aria-labelledby="datos-generales" className="flex flex-col gap-3">
        <h2
          id="datos-generales"
          className="text-lg font-semibold text-slate-800"
        >
          Datos generales
        </h2>
        <dl className="grid gap-4 rounded-md border border-slate-200 bg-white p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Tipo
            </dt>
            <dd className="mt-0.5 text-sm text-slate-800">{data.tipo.nombre}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Ubicación
            </dt>
            <dd className="mt-0.5 text-sm text-slate-800">{data.ubicacion}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="licencia" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="licencia" className="text-lg font-semibold text-slate-800">
            Licencia sanitaria
          </h2>
          <Button
            type="button"
            variant="secondary"
            onClick={recargar}
            disabled={loading}
          >
            {loading ? 'Actualizando…' : 'Actualizar'}
          </Button>
        </div>

        <div aria-busy={loading}>
          <ResumenLicencia licencia={data.licencia} />
        </div>
      </section>

      <section
        aria-label="Documento y checklist de la licencia"
        className="flex flex-col gap-3"
      >
        <DocumentoPanel origen="licencia" id={data.establecimientoId} />
        <ChecklistPanel origen="licencia" id={data.establecimientoId} />
      </section>
    </section>
  )
}
