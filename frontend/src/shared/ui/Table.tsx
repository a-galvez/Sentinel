import type { ReactElement, ReactNode } from 'react'

export type ColumnaTabla<T> = {
  clave: string
  titulo: string
  render: (fila: T) => ReactNode
  className?: string
}

type Props<T> = {
  columnas: ColumnaTabla<T>[]
  filas: T[]
  claveDe: (fila: T) => string
  vacio?: ReactNode
}

// Tabla genérica: no conoce el dominio, solo recibe columnas y filas.
export function Table<T>({ columnas, filas, claveDe, vacio }: Props<T>): ReactElement {
  if (filas.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white/70 p-10 text-center text-sm text-ink-soft">
        {vacio ?? 'No hay datos para mostrar.'}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-brand-50/50 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          <tr>
            {columnas.map((columna) => (
              <th
                key={columna.clave}
                scope="col"
                className={`px-4 py-3 whitespace-nowrap ${columna.className ?? ''}`}
              >
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {filas.map((fila) => (
            <tr key={claveDe(fila)} className="transition-colors hover:bg-brand-50/40">
              {columnas.map((columna) => (
                <td
                  key={columna.clave}
                  className={`px-4 py-3.5 align-middle ${columna.className ?? ''}`}
                >
                  {columna.render(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
