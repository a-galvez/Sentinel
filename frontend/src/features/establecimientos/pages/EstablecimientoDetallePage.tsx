import { useState } from 'react'
import type { ReactElement } from 'react'
import { navigate } from '@/app/router/types'
import { ChecklistPanel } from '@/features/documento/ChecklistPanel'
import { DocumentoPanel } from '@/features/documento/DocumentoPanel'
import type { Documento } from '@/features/documento/schemas'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { obtenerEstablecimiento } from '../api'
import { ConfirmarBaja } from '../components/ConfirmarBaja'
import { useSolicitud } from '../useSolicitud'

export function EstablecimientoDetallePage({
  id,
}: {
  id: string
}): ReactElement {
  const [confirmandoBaja, setConfirmandoBaja] = useState(false)
  const [documentoEmitido, setDocumentoEmitido] = useState<Documento | null>(null)
  const { data, error, recargar } = useSolicitud(
    `establecimiento:${id}`,
    () => obtenerEstablecimiento(id),
  )

  function alEmitir(documento: Documento) {
    setDocumentoEmitido(documento)
    recargar()
  }

  if (error) {
    const noEncontrado = error.status === 404

    return (
      <section className="flex flex-col gap-4">
        <a
          href="#/establecimientos"
          className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline"
        >
          ← Volver a establecimientos
        </a>

        <div
          role="alert"
          className="rounded-2xl border border-red-200 border-l-4 border-l-red-400 bg-red-50/60 p-4 text-sm text-ink-soft"
        >
          <p className="font-semibold text-red-700">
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
          className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline"
        >
          ← Volver a establecimientos
        </a>

        <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-line bg-white p-5 shadow-card">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
              {data.nombre}
            </h1>
            <p className="mt-0.5 text-sm text-ink-soft">{data.tipo.nombre}</p>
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
          className="font-display text-lg font-semibold tracking-tight text-ink"
        >
          Datos generales
        </h2>
        <dl className="grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-card sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
              Tipo
            </dt>
            <dd className="mt-0.5 text-sm text-ink">{data.tipo.nombre}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
              Ubicación
            </dt>
            <dd className="mt-0.5 text-sm text-ink">{data.ubicacion}</dd>
          </div>
        </dl>
      </section>

      <section
        aria-label="Documento y checklist de la licencia"
        className="flex flex-col gap-3"
      >
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
          Documento y checklist
        </h2>
        <DocumentoPanel
          origen="licencia"
          id={data.establecimientoId}
          onCambio={recargar}
          actualizacion={documentoEmitido ?? undefined}
        />
        <ChecklistPanel
          key={data.licencia?.estado}
          origen="licencia"
          id={data.establecimientoId}
          soloLectura={data.licencia?.estado !== 'EnTramite'}
          onEmision={alEmitir}
        />
      </section>
    </section>
  )
}
