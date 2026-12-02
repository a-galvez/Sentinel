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
    return <span className="text-sm text-ink-soft">Sin licencia</span>
  }

  return (
    <div className="flex flex-col gap-1">
      <EstadoBadge estado={licencia.estado} />
      <span className="text-xs text-ink-soft">
        {licencia.tipoDocumento.nombre}
        {licencia.numero ? ` · ${licencia.numero}` : ''}
      </span>
      {licencia.fechaVencimiento && (
        <span className="text-xs text-ink-soft">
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
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Lista de establecimientos</caption>
          <thead className="bg-brand-50/50 text-[11px] uppercase tracking-[0.14em] text-ink-soft">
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
          <tbody className="divide-y divide-line/70">
            {items.map((establecimiento) => (
              <tr
                key={establecimiento.establecimientoId}
                className="transition-colors hover:bg-brand-50/40"
              >
                <td className="px-4 py-3.5">
                  <a
                    href={urlDetalle(establecimiento.establecimientoId)}
                    className="font-semibold text-brand-700 transition-colors hover:text-brand-800 hover:underline"
                  >
                    {establecimiento.nombre}
                  </a>
                </td>
                <td className="px-4 py-3.5 text-ink-soft">{establecimiento.tipo.nombre}</td>
                <td className="px-4 py-3.5 text-ink-soft">{establecimiento.ubicacion}</td>
                <td className="px-4 py-3.5">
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
              className="block rounded-2xl border border-line bg-white p-4 shadow-soft transition-colors hover:border-brand-300 hover:bg-brand-50/30 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{establecimiento.nombre}</p>
                  <p className="text-sm text-ink-soft">{establecimiento.tipo.nombre}</p>
                </div>
                <LicenciaInfo establecimiento={establecimiento} />
              </div>
              <p className="mt-2 text-sm text-ink-soft">{establecimiento.ubicacion}</p>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
