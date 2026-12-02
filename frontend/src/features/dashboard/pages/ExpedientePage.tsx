import type { ReactElement } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { useFetch } from '@/shared/api/useFetch'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { ExpedienteChecklist } from '../components/ExpedienteChecklist'
import { ExpedienteRegistro } from '../components/ExpedienteRegistro'
import { urlExpediente } from '../api'
import { formatearFechaHora } from '../formato'
import { expedienteSchema } from '../schemas'
import type { Expediente } from '../schemas'

export function ExpedientePage({ id }: { id: string }): ReactElement {
  const { estado } = useAuth()

  // No disparar la petición hasta que la sesión esté resuelta: de lo contrario,
  // tras una recarga el GET sale sin access token (vive solo en memoria) → 401.
  const { data, loading, error, reload } = useFetch<Expediente>(
    estado === 'autenticado' ? urlExpediente(id) : null,
    expedienteSchema,
  )

  if (!data) {
    if (error) {
      const noEncontrado = error.status === 404

      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-soft">
            {noEncontrado
              ? 'El producto no existe o fue dado de baja.'
              : error.message}
          </p>
          <div className="flex gap-2">
            <a
              href={`#/productos/${id}`}
              className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50"
            >
              Volver al producto
            </a>
            {!noEncontrado && (
              <Button type="button" variant="secondary" onClick={reload}>
                Reintentar
              </Button>
            )}
          </div>
        </div>
      )
    }

    if (loading) {
      return (
        <div className="py-10">
          <Spinner />
        </div>
      )
    }

    return <></>
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <a
          href={`#/productos/${id}`}
          className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline"
        >
          ← Volver al producto
        </a>
        <Button type="button" onClick={() => window.print()}>
          Imprimir / Guardar PDF
        </Button>
      </div>

      <article className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 shadow-card print:border-0 print:shadow-none print:p-0">
        <header className="flex flex-col gap-1 border-b border-line pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
            {data.empresa.nombre || '—'}
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Expediente del producto
          </h1>
          <p className="text-lg text-ink">{data.producto.nombre}</p>
          <p className="text-sm text-ink-soft">
            Categoría: {data.producto.categoria.nombre}
          </p>
          <p className="text-xs text-ink-soft/70">
            Generado el {formatearFechaHora(data.generadoEn)}
          </p>
        </header>

        <ExpedienteRegistro registro={data.registro ?? null} />

        {data.checklist && <ExpedienteChecklist checklist={data.checklist} />}
      </article>
    </div>
  )
}
