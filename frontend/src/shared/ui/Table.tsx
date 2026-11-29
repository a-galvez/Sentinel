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
      <div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        {vacio ?? 'No hay datos para mostrar.'}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {columnas.map((columna) => (
              <th
                key={columna.clave}
                scope="col"
                className={`px-3 py-2 font-medium ${columna.className ?? ''}`}
              >
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filas.map((fila) => (
            <tr key={claveDe(fila)} className="hover:bg-slate-50">
              {columnas.map((columna) => (
                <td
                  key={columna.clave}
                  className={`px-3 py-2 align-middle ${columna.className ?? ''}`}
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
