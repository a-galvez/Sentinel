import type { ReactElement } from 'react'
import { formatearFecha } from '@/shared/lib/fechas'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import type { Alerta, AlertasResponse } from '../schemas'

const SHADOW =
  'shadow-[shadow:rgba(50,50,93,0.25)_0px_6px_12px_-2px,rgba(0,0,0,0.3)_0px_3px_7px_-3px]'

type ClaveGrupo = 'vencidos' | 'hasta30Dias' | 'de31A60Dias' | 'de61A90Dias'

const grupos: { clave: ClaveGrupo; titulo: string }[] = [
  { clave: 'vencidos', titulo: 'Vencidos' },
  { clave: 'hasta30Dias', titulo: 'Hasta 30 días' },
  { clave: 'de31A60Dias', titulo: 'De 31 a 60 días' },
  { clave: 'de61A90Dias', titulo: 'De 61 a 90 días' },
]

function textoDias(dias: number): string {
  const abs = Math.abs(dias)
  if (dias < 0) return `Vencido hace ${abs} ${abs === 1 ? 'día' : 'días'}`
  if (dias === 0) return 'Vence hoy'
  return `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`
}

function enlace(alerta: Alerta): string | null {
  if (alerta.tipo === 'Producto' && alerta.productoId) {
    return `#/productos/${alerta.productoId}`
  }
  if (alerta.tipo === 'Licencia' && alerta.establecimientoId) {
    return `#/establecimientos/${alerta.establecimientoId}`
  }
  return null
}

function claveAlerta(alerta: Alerta): string {
  return alerta.productoId ?? alerta.establecimientoId ?? `${alerta.tipo}-${alerta.numero}`
}

function AlertaItem({ alerta }: { alerta: Alerta }): ReactElement {
  const href = enlace(alerta)
  const clases = `block rounded-md border border-slate-200 bg-white px-3 py-2 ${SHADOW}`

  const contenido = (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-800">{alerta.nombre}</p>
        <p className="text-xs text-slate-500">
          {alerta.tipo === 'Producto' ? 'Producto' : 'Licencia'} · {alerta.numero}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
        <span>Vence {formatearFecha(alerta.fechaVencimiento)}</span>
        <span
          className={
            alerta.estado === 'Vencido'
              ? 'font-medium text-red-700'
              : 'font-medium text-amber-700'
          }
        >
          {textoDias(alerta.diasParaVencer)}
        </span>
        <EstadoBadge estado={alerta.estado} />
      </div>
    </div>
  )

  if (!href) {
    return <li className={clases}>{contenido}</li>
  }

  return (
    <li>
      <a href={href} className={`${clases} hover:border-teal-600 hover:bg-slate-50`}>
        {contenido}
      </a>
    </li>
  )
}

export function AlertasPanel({ alertas }: { alertas: AlertasResponse }): ReactElement {
  if (alertas.total === 0) {
    return (
      <p className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-500">
        No hay alertas de vencimiento.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {grupos.map((g) => {
        const items = alertas[g.clave]
        if (items.length === 0) return null

        return (
          <div key={g.clave}>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              {g.titulo}
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {items.length}
              </span>
            </h3>
            <ul className="flex flex-col gap-2">
              {items.map((a) => (
                <AlertaItem key={claveAlerta(a)} alerta={a} />
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}