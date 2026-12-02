import type { ReactElement } from 'react'
import { formatearFecha } from '@/shared/lib/fechas'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import type { Alerta, AlertasResponse } from '../schemas'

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
  const clases =
    'block rounded-xl border border-line bg-white px-4 py-3 transition-colors'

  const contenido = (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{alerta.nombre}</p>
        <p className="text-xs text-ink-soft">
          {alerta.tipo === 'Producto' ? 'Producto' : 'Licencia'} · {alerta.numero}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-soft">
        <span>Vence {formatearFecha(alerta.fechaVencimiento)}</span>
        <span
          className={
            alerta.estado === 'Vencido'
              ? 'font-semibold text-red-700'
              : 'font-semibold text-amber-700'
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
      <a
        href={href}
        className={`${clases} hover:border-brand-300 hover:bg-brand-50/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/15`}
      >
        {contenido}
      </a>
    </li>
  )
}

export function AlertasPanel({ alertas }: { alertas: AlertasResponse }): ReactElement {
  if (alertas.total === 0) {
    return (
      <p className="rounded-2xl border border-line bg-white p-5 text-sm text-ink-soft">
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
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              {g.titulo}
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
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
