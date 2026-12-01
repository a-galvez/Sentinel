import { useCallback, useState } from 'react'
import type { ReactElement } from 'react'
import { navigate } from '@/app/router/types'
import { ApiError } from '@/shared/api/errors'
import { useFetch } from '@/shared/api/useFetch'
import { Button } from '@/shared/ui/Button'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import { Modal } from '@/shared/ui/Modal'
import { Spinner } from '@/shared/ui/Spinner'
import { ChecklistPanel } from '@/features/documento/ChecklistPanel'
import { DocumentoPanel } from '@/features/documento/DocumentoPanel'
import type { Documento } from '@/features/documento/schemas'
import { darDeBaja, editar, urlProducto } from '../api'
import { productoResumenSchema } from '../schemas'
import type { Producto } from '../schemas'
import { FormularioEditarProducto } from '../components/FormularioEditarProducto'

export function ProductoDetallePage({ id }: { id: string }): ReactElement {
  const { data, loading, error, reload } = useFetch<Producto>(
    urlProducto(id),
    productoResumenSchema,
  )

  const [editando, setEditando] = useState(false)
  const [modalBaja, setModalBaja] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  const [errorBaja, setErrorBaja] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [documentoEmitido, setDocumentoEmitido] = useState<Documento | null>(null)

  const alEmitir = useCallback(
    (documento: Documento) => {
      setDocumentoEmitido(documento)
      reload()
    },
    [reload],
  )

  const guardarNombre = useCallback(
    async (nombre: string) => {
      await editar(id, nombre)
      setEditando(false)
      setAviso('Nombre actualizado.')
      reload()
    },
    [id, reload],
  )

  const confirmarBaja = async () => {
    setEliminando(true)
    setErrorBaja(null)

    try {
      await darDeBaja(id)
      navigate('/productos')
    } catch (err) {
      setErrorBaja(
        err instanceof ApiError ? err.message : 'No se pudo dar de baja el producto.',
      )
      setEliminando(false)
    }
  }

  if (!data) {
    if (error) {
      const noEncontrado = error.status === 404
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-700">
            {noEncontrado
              ? 'El producto no existe o fue dado de baja.'
              : error.message}
          </p>
          <div className="flex gap-2">
            <a
              href="#/productos"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Volver a productos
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

    return (
      <div className="py-10">
        <Spinner />
      </div>
    )
  }

  const registro = data.registro

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a href="#/productos" className="text-sm font-medium text-teal-700 hover:underline">
          ← Volver a productos
        </a>
        <a
          href={`#/productos/${id}/expediente`}
          className="text-sm font-medium text-teal-700 hover:underline"
        >
          Ver expediente
        </a>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-slate-200 bg-white p-4">
        <div className="min-w-[220px] flex-1">
          <h1 className="text-xl font-semibold text-slate-800">{data.nombre}</h1>
          <p className="text-sm text-slate-500">Categoría: {data.categoria.nombre}</p>
          <div className="mt-2">
            {registro ? (
              <EstadoBadge estado={registro.estado} />
            ) : (
              <span className="text-xs text-slate-500">Sin registro sanitario</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editando && (
            <Button type="button" onClick={() => setEditando(true)}>
              Editar nombre
            </Button>
          )}
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              setErrorBaja(null)
              setModalBaja(true)
            }}
          >
            Dar de baja
          </Button>
        </div>
      </header>

      {aviso && (
        <p
          role="status"
          className="rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800"
        >
          {aviso}
        </p>
      )}

      {loading && !editando && <p className="text-xs text-slate-500">Actualizando…</p>}

      {editando && (
        <section className="rounded-md border border-slate-200 bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-slate-800">Editar producto</h2>
          <FormularioEditarProducto
            nombreInicial={data.nombre}
            onGuardar={guardarNombre}
            onCancelar={() => setEditando(false)}
          />
        </section>
      )}

      {registro && (
        <section className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-slate-800">Documento y checklist</h2>
          <DocumentoPanel
            origen="registro"
            id={id}
            onCambio={reload}
            actualizacion={documentoEmitido ?? undefined}
          />
          <ChecklistPanel
            key={registro.estado}
            origen="registro"
            id={id}
            soloLectura={registro.estado !== 'EnTramite'}
            onEmision={alEmitir}
          />
        </section>
      )}

      <Modal
        abierto={modalBaja}
        titulo="Dar de baja el producto"
        onCerrar={() => {
          if (!eliminando) setModalBaja(false)
        }}
      >
        <p className="text-sm text-slate-700">
          El producto dejará de aparecer en listas, alertas y dashboard. Sus datos no se
          borran.
        </p>
        {errorBaja && <p className="mt-2 text-sm text-red-600">{errorBaja}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setModalBaja(false)}
            disabled={eliminando}
          >
            Cancelar
          </Button>
          <Button type="button" variant="danger" onClick={confirmarBaja} disabled={eliminando}>
            {eliminando ? 'Dando de baja…' : 'Dar de baja'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
