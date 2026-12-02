import { useState } from 'react'
import type { ReactElement } from 'react'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { FiltrosListado } from '@/shared/ui/FiltrosListado'
import type { FiltrosListado as Filtros, OpcionFiltro } from '@/shared/ui/FiltrosListado'
import { FormularioEstablecimiento } from '../components/FormularioEstablecimiento'
import { Paginacion } from '../components/Paginacion'
import { TablaEstablecimientos } from '../components/TablaEstablecimientos'
import type { EstablecimientoCreadoResponse } from '../schemas'
import { useEstablecimientos } from '../useEstablecimientos'

const TAMANO_PAGINA = 20

const OPCIONES_ESTADO: OpcionFiltro[] = [
  { valor: '', texto: 'Todos' },
  { valor: 'NoVerificado', texto: 'No verificado' },
  { valor: 'EnTramite', texto: 'En trámite' },
  { valor: 'Vigente', texto: 'Vigente' },
  { valor: 'PorVencer', texto: 'Por vencer' },
  { valor: 'Vencido', texto: 'Vencido' },
]

export function EstablecimientosPage(): ReactElement {
  const [pagina, setPagina] = useState(1)
  const [filtros, setFiltros] = useState<Filtros>({ q: '', estado: '' })
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [exito, setExito] = useState<EstablecimientoCreadoResponse | null>(null)
  const { data, loading, error, recargar } = useEstablecimientos(
    pagina,
    TAMANO_PAGINA,
    filtros,
  )

  function cambiarFiltros(nuevos: Filtros): void {
    setFiltros(nuevos)
    setPagina(1)
  }

  function abrirFormulario(): void {
    setExito(null)
    setMostrarFormulario(true)
  }

  function alCrear(respuesta: EstablecimientoCreadoResponse): void {
    setExito(respuesta)
    setMostrarFormulario(false)
    setFiltros({ q: '', estado: '' })
    if (pagina === 1) {
      recargar()
    } else {
      setPagina(1)
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Red de locales
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Establecimientos
          </h1>
          <p className="text-sm text-ink-soft">
            Locales de tu empresa y el estado de su licencia sanitaria.
          </p>
        </div>
        {!mostrarFormulario && (
          <Button type="button" onClick={abrirFormulario}>
            Registrar establecimiento
          </Button>
        )}
      </header>

      {exito && (
        <AvisoCreado respuesta={exito} onCerrar={() => setExito(null)} />
      )}

      {mostrarFormulario && (
        <FormularioEstablecimiento
          onCreado={alCrear}
          onCancelar={() => setMostrarFormulario(false)}
        />
      )}

      <FiltrosListado
        filtros={filtros}
        opcionesEstado={OPCIONES_ESTADO}
        labelBusqueda="Buscar"
        placeholderBusqueda="Nombre o ubicación"
        onCambiar={cambiarFiltros}
      />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 border-l-4 border-l-red-400 bg-red-50/60 p-4 text-sm text-ink-soft"
        >
          <p className="font-semibold text-red-700">{error.message}</p>
          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            onClick={recargar}
          >
            Reintentar
          </Button>
        </div>
      )}

      {!error && loading && !data && (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Spinner />
        </div>
      )}

      {!error && data && (
        <>
          {loading && (
            <p className="text-sm text-ink-soft" aria-live="polite">
              Actualizando…
            </p>
          )}

          <div aria-busy={loading}>
            {data.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
                <p className="font-semibold text-ink">
                  No hay establecimientos que coincidan.
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  Ajusta los filtros o registra un nuevo establecimiento.
                </p>
              </div>
            ) : (
              <TablaEstablecimientos items={data.items} />
            )}
          </div>

          <Paginacion
            pagina={data.pagina}
            tamanoPagina={data.tamanoPagina}
            total={data.total}
            onCambiar={setPagina}
          />
        </>
      )}
    </section>
  )
}

function AvisoCreado({
  respuesta,
  onCerrar,
}: {
  respuesta: EstablecimientoCreadoResponse
  onCerrar: () => void
}): ReactElement {
  const { establecimiento, mensaje } = respuesta
  const conAdvertencia = Boolean(mensaje)

  return (
    <div
      role="status"
      className={`rounded-2xl border border-line border-l-4 bg-white p-4 text-sm text-ink-soft shadow-soft ${
        conAdvertencia ? 'border-l-amber-400' : 'border-l-brand-500'
      }`}
    >
      <p
        className={`font-semibold ${
          conAdvertencia ? 'text-amber-700' : 'text-brand-700'
        }`}
      >
        {conAdvertencia
          ? 'Establecimiento guardado con una advertencia.'
          : 'Establecimiento registrado.'}
      </p>

      {mensaje && <p className="mt-1">{mensaje}</p>}

      {establecimiento.licencia?.requiereVerificacion && (
        <p className="mt-1">
          Su licencia quedó sin verificar. Entra al detalle para indicar si ya la
          tienes.
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-4">
        <a
          href={`#/establecimientos/${establecimiento.establecimientoId}`}
          className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800"
        >
          Ver detalle
        </a>
        <button
          type="button"
          onClick={onCerrar}
          className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800"
        >
          Cerrar
        </button>
      </div>
    </div>
  )
}
