import type { ReactElement } from 'react'
import { formatearFecha } from '@/shared/lib/fechas'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import type { EstablecimientoResumen } from '../schemas'

function LicenciaInfo({
  establecimiento,
}: {
  establecimiento: EstablecimientoResumen
}): ReactElement {
  const { licencia } = establecimiento

  if (!licencia) {
    return <span className="text-sm text-slate-500">Sin licencia</span>
  }

  return (
    <div className="flex flex-col gap-1">
      <EstadoBadge estado={licencia.estado} />
      <span className="text-xs text-slate-500">
        {licencia.tipoDocumento.nombre}
        {licencia.numero ? ` · ${licencia.numero}` : ''}
      </span>
      {licencia.fechaVencimiento && (
        <span className="text-xs text-slate-500">
          Vence: {formatearFecha(licencia.fechaVencimiento)}
        </span>
      )}
    </div>
  )
}

function urlDetalle(id: string): string {
  return `#/establecimientos/${id}`
}

export function TablaEstablecimientos({
  items,
}: {
  items: EstablecimientoResumen[]
}): ReactElement {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Lista de establecimientos</caption>
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Establecimiento
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Tipo
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Ubicación
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Licencia
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((establecimiento) => (
              <tr key={establecimiento.establecimientoId} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <a
                    href={urlDetalle(establecimiento.establecimientoId)}
                    className="font-medium text-teal-700 hover:underline"
                  >
                    {establecimiento.nombre}
                  </a>
                </td>
                <td className="px-4 py-3 text-slate-600">{establecimiento.tipo.nombre}</td>
                <td className="px-4 py-3 text-slate-600">{establecimiento.ubicacion}</td>
                <td className="px-4 py-3">
                  <LicenciaInfo establecimiento={establecimiento} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {items.map((establecimiento) => (
          <li key={establecimiento.establecimientoId}>
            <a
              href={urlDetalle(establecimiento.establecimientoId)}
              className="block rounded-lg border border-slate-200 bg-white p-4 hover:border-teal-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-800">{establecimiento.nombre}</p>
                  <p className="text-sm text-slate-500">{establecimiento.tipo.nombre}</p>
                </div>
                <LicenciaInfo establecimiento={establecimiento} />
              </div>
              <p className="mt-2 text-sm text-slate-600">{establecimiento.ubicacion}</p>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
