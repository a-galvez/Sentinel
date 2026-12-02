import { useCallback, useState } from 'react'
import type { ReactElement } from 'react'
import { useFetch } from '@/shared/api/useFetch'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Spinner'
import { URL_CATEGORIAS, URL_ESTADOS, crear, urlListado } from '../api'
import {
  catalogoItemsSchema,
  estadosCatalogoSchema,
  productoPaginaSchema,
} from '../schemas'
import type {
  CatalogoItem,
  CrearProductoForm,
  EstadoCatalogoItem,
  ProductoPagina,
} from '../schemas'
import { FiltrosProductos } from '../components/FiltrosProductos'
import { FormularioCrearProducto } from '../components/FormularioCrearProducto'
import { Modal } from '@/shared/ui/Modal'
import { Paginador } from '@/shared/ui/Paginador'
import { TablaProductos } from '../components/TablaProductos'

const TAMANO_PAGINA = 20

export function ProductosPage(): ReactElement {
  const [pagina, setPagina] = useState(1)
  const [filtros, setFiltros] = useState({ q: '', estado: '' })
  const [modalAbierto, setModalAbierto] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  const { data, loading, error, reload } = useFetch<ProductoPagina>(
    urlListado({
      q: filtros.q || undefined,
      estado: filtros.estado || undefined,
      pagina,
      tamanoPagina: TAMANO_PAGINA,
    }),
    productoPaginaSchema,
  )

  const categorias = useFetch<CatalogoItem[]>(URL_CATEGORIAS, catalogoItemsSchema)
  const estados = useFetch<EstadoCatalogoItem[]>(URL_ESTADOS, estadosCatalogoSchema)

  const cerrarModal = useCallback(() => setModalAbierto(false), [])

  const guardar = useCallback(
    async (datos: CrearProductoForm) => {
      const creado = await crear(datos)
      setAviso(creado.mensaje ?? `Producto «${creado.producto.nombre}» creado.`)
      setModalAbierto(false)
      setPagina(1)
      reload()
    },
    [reload],
  )

  const cambiarFiltros = (nuevos: { q: string; estado: string }) => {
    setFiltros(nuevos)
    setPagina(1)
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Catálogo sanitario
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Productos
          </h1>
          <p className="text-sm text-ink-soft">
            Registro sanitario de los productos de tu empresa.
          </p>
        </div>
        <Button type="button" onClick={() => setModalAbierto(true)}>
          Nuevo producto
        </Button>
      </header>

      <FiltrosProductos
        q={filtros.q}
        estado={filtros.estado}
        estados={estados.data ?? []}
        onCambiar={cambiarFiltros}
      />

      {aviso && (
        <p
          role="status"
          className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          {aviso}
        </p>
      )}

      {loading && !data && <Spinner />}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-700">
          <p>{error.message}</p>
          <Button type="button" variant="secondary" className="mt-3" onClick={reload}>
            Reintentar
          </Button>
        </div>
      )}

      {data && (
        <>
          <TablaProductos productos={data.items} />
          <Paginador
            pagina={data.pagina}
            tamanoPagina={data.tamanoPagina}
            total={data.total}
            onCambiarPagina={setPagina}
          />
        </>
      )}

      <Modal abierto={modalAbierto} titulo="Nuevo producto" onCerrar={cerrarModal}>
        {categorias.error ? (
          <p className="text-sm text-red-600">
            No se pudieron cargar las categorías. Cierra y vuelve a intentarlo.
          </p>
        ) : (
          <FormularioCrearProducto
            categorias={categorias.data ?? []}
            onGuardar={guardar}
            onCancelar={cerrarModal}
          />
        )}
      </Modal>
    </div>
  )
}
