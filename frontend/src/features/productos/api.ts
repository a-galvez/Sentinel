import { request } from '@/shared/api/request'
import { productoCreadoSchema, productoResumenSchema } from './schemas'
import type { CrearProductoForm, Producto, ProductoCreado } from './schemas'

// Filtros del listado (H4). `estado` viaja con el nombre del enum.
export type FiltrosProductos = {
  q?: string
  estado?: string
  pagina: number
  tamanoPagina: number
}

export const URL_CATEGORIAS = '/catalogos/categorias-producto'
export const URL_ESTADOS = '/catalogos/estados-vencimiento'

// `useFetch` recibe una URL, no un objeto de configuración: serializamos los
// filtros aquí, omitiendo los vacíos, para que la lista y los tests usen la
// misma regla.
export function urlListado(filtros: FiltrosProductos): string {
  const params = new URLSearchParams()
  if (filtros.q) params.set('q', filtros.q)
  if (filtros.estado) params.set('estado', filtros.estado)
  params.set('pagina', String(filtros.pagina))
  params.set('tamanoPagina', String(filtros.tamanoPagina))
  return `/productos?${params.toString()}`
}

export function urlProducto(productoId: string): string {
  return `/productos/${productoId}`
}

export function crear(datos: CrearProductoForm): Promise<ProductoCreado> {
  return request<ProductoCreado>(
    { url: '/productos', method: 'POST', data: datos },
    productoCreadoSchema,
  )
}

// PATCH parcial: la categoría es inmutable, por eso solo se envía el nombre.
export function editar(productoId: string, nombre: string): Promise<Producto> {
  return request<Producto>(
    { url: urlProducto(productoId), method: 'PATCH', data: { nombre } },
    productoResumenSchema,
  )
}

export function darDeBaja(productoId: string): Promise<void> {
  return request<void>({ url: urlProducto(productoId), method: 'DELETE' })
}
