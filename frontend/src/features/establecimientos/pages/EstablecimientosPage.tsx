import { useState } from 'react'
import type { ReactElement } from 'react'
import { Button } from '@/shared/ui/Button'
import { Select } from '@/shared/ui/Select'
import { Spinner } from '@/shared/ui/Spinner'
import { FormularioEstablecimiento } from '../components/FormularioEstablecimiento'
import { Paginacion } from '../components/Paginacion'
import { TablaEstablecimientos } from '../components/TablaEstablecimientos'
import type { EstadoLicencia, EstablecimientoCreadoResponse } from '../schemas'
import { useEstablecimientos } from '../useEstablecimientos'

const TAMANO_PAGINA = 20

type FiltroEstado = 'todos' | 'sin-licencia' | EstadoLicencia

const FILTROS: { valor: FiltroEstado; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'NoVerificado', texto: 'No verificado' },
  { valor: 'EnTramite', texto: 'En trámite' },
  { valor: 'Vigente', texto: 'Vigente' },
  { valor: 'PorVencer', texto: 'Por vencer' },
  { valor: 'Vencido', texto: 'Vencido' },
  { valor: 'sin-licencia', texto: 'Sin licencia' },
]

function esFiltroEstado(valor: string): valor is FiltroEstado {
  return FILTROS.some((filtro) => filtro.valor === valor)
}

export function EstablecimientosPage(): ReactElement {
  const [pagina, setPagina] = useState(1)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [exito, setExito] = useState<EstablecimientoCreadoResponse | null>(null)
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('todos')
  const { data, loading, error, recargar } = useEstablecimientos(
    pagina,
    TAMANO_PAGINA,
  )

  const itemsVisibles =
    data?.items.filter((establecimiento) => {
      if (filtroEstado === 'todos') return true
      if (filtroEstado === 'sin-licencia') {
        return establecimiento.licencia === null
      }
      return establecimiento.licencia?.estado === filtroEstado
    }) ?? []

  const conFiltro = filtroEstado !== 'todos'

  function abrirFormulario(): void {
    setExito(null)
    setMostrarFormulario(true)
  }

  function alCrear(respuesta: EstablecimientoCreadoResponse): void {
    setExito(respuesta)
    setMostrarFormulario(false)
    setFiltroEstado('todos')
    if (pagina === 1) {
      recargar()
    } else {
      setPagina(1)
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">
            Establecimientos
          </h1>
          <p className="text-sm text-slate-500">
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

      {error && (
        <div
          role="alert"
          className="rounded-md border border-slate-200 border-l-4 border-l-red-400 bg-white p-4 text-sm text-slate-600"
        >
          <p className="font-medium text-red-700">{error.message}</p>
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
            <p className="text-sm text-slate-500" aria-live="polite">
              Actualizando…
            </p>
          )}

          {data.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-medium text-slate-700">
                Aún no tienes establecimientos registrados.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Usa “Registrar establecimiento” para crear el primero.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="w-full max-w-xs">
                  <Select
                    label="Estado de la licencia"
                    value={filtroEstado}
                    onChange={(evento) => {
                      const valor = evento.target.value
                      if (esFiltroEstado(valor)) setFiltroEstado(valor)
                    }}
                  >
                    {FILTROS.map((filtro) => (
                      <option key={filtro.valor} value={filtro.valor}>
                        {filtro.texto}
                      </option>
                    ))}
                  </Select>
                  <p className="mt-1 text-xs text-slate-500">
                    Filtra los establecimientos de esta página.
                  </p>
                </div>

                {conFiltro && (
                  <p className="text-sm text-slate-500" aria-live="polite">
                    {itemsVisibles.length} de {data.items.length} en esta página
                  </p>
                )}
              </div>

              <div aria-busy={loading}>
                {itemsVisibles.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="font-medium text-slate-700">
                      No hay establecimientos con ese estado en esta página.
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Cambia de página o quita el filtro.
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      className="mt-4"
                      onClick={() => setFiltroEstado('todos')}
                    >
                      Quitar filtro
                    </Button>
                  </div>
                ) : (
                  <TablaEstablecimientos items={itemsVisibles} />
                )}
              </div>

              <Paginacion
                pagina={pagina}
                tamanoPagina={data.tamanoPagina}
                total={data.total}
                onCambiar={setPagina}
              />
            </>
          )}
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
      className={`rounded-md border border-slate-200 border-l-4 bg-white p-4 text-sm text-slate-600 ${
        conAdvertencia ? 'border-l-amber-400' : 'border-l-green-500'
      }`}
    >
      <p
        className={`font-medium ${
          conAdvertencia ? 'text-amber-700' : 'text-green-700'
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
          className="font-medium underline"
        >
          Ver detalle
        </a>
        <button
          type="button"
          onClick={onCerrar}
          className="font-medium underline"
        >
          Cerrar
        </button>
      </div>
    </div>
  )
}
