import type { ReactElement, ReactNode } from 'react'
import { useFetch } from '@/shared/api/useFetch'
import { formatearFecha } from '@/shared/lib/fechas'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { AlertasPanel } from '../components/AlertasPanel'
import { DonaEstados } from '../components/DonaEstados'
import { KpiRiesgo } from '../components/KpiRiesgo'
import { VencimientosPorRango } from '../components/VencimientosPorRango'
import { alertasResponseSchema, dashboardResumenSchema } from '../schemas'
import type { AlertasResponse, DashboardResumen } from '../schemas'

function ErrorBloque({
  mensaje,
  onReintentar,
}: {
  mensaje: string
  onReintentar: () => void
}): ReactElement {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-700">
      <p>{mensaje}</p>
      <Button variant="secondary" className="mt-3" onClick={onReintentar}>
        Reintentar
      </Button>
    </div>
  )
}

function Seccion({
  titulo,
  descripcion,
  derecha,
  children,
}: {
  titulo: string
  descripcion?: string
  derecha?: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className="h-6 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-ink">{titulo}</h2>
          <div className="h-px flex-1 bg-line" aria-hidden="true" />
          {derecha}
        </div>
        {descripcion && <p className="mt-1 pl-4.5 text-sm text-ink-soft">{descripcion}</p>}
      </div>
      {children}
    </section>
  )
}

export function DashboardPage(): ReactElement {
  const resumen = useFetch<DashboardResumen>('/dashboard/resumen', dashboardResumenSchema)
  const alertas = useFetch<AlertasResponse>('/alertas', alertasResponseSchema)

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
          Panel · Control sanitario
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Panel de riesgo
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-ink-soft">
          Lo que requiere atención y cómo se distribuyen tus documentos.
          {resumen.data && ` Referencia: ${formatearFecha(resumen.data.fechaReferencia)}.`}
        </p>
      </header>

      {resumen.loading ? (
        <Spinner />
      ) : resumen.error ? (
        <ErrorBloque mensaje={resumen.error.message} onReintentar={resumen.reload} />
      ) : resumen.data ? (
        <>
          <Seccion titulo="Requiere atención" descripcion="Documentos vencidos o próximos a vencer.">
            <KpiRiesgo resumen={resumen.data} />
          </Seccion>

          <Seccion titulo="Distribución por estado" descripcion="Cómo se reparten tus documentos.">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <DonaEstados titulo="Productos" totales={resumen.data.productos} />
              <DonaEstados titulo="Licencias" totales={resumen.data.licencias} />
            </div>
          </Seccion>
        </>
      ) : null}

      <Seccion
        titulo="Alertas de vencimiento"
        derecha={
          alertas.data && alertas.data.total > 0 ? (
            <span className="text-xs font-medium text-ink-soft">{alertas.data.total} en total</span>
          ) : null
        }
      >
        {alertas.loading ? (
          <Spinner />
        ) : alertas.error ? (
          <ErrorBloque mensaje={alertas.error.message} onReintentar={alertas.reload} />
        ) : alertas.data ? (
          <>
            <VencimientosPorRango alertas={alertas.data} />
            <AlertasPanel alertas={alertas.data} />
          </>
        ) : null}
      </Seccion>
    </div>
  )
}
