import type { ReactElement } from 'react'
import { AlertTriangle, Clock } from 'lucide-react'
import type { DashboardResumen } from '../schemas'

type Tono = {
  numero: string
  circulo: string
  descripcion: string
  icono: ReactElement
}

const VENCIDO: Tono = {
  numero: 'text-red-600',
  circulo: 'bg-red-50 text-red-600 ring-red-100',
  descripcion: 'Requieren renovación',
  icono: <AlertTriangle className="h-6 w-6" aria-hidden="true" />,
}
const POR_VENCER: Tono = {
  numero: 'text-amber-600',
  circulo: 'bg-amber-50 text-amber-600 ring-amber-100',
  descripcion: 'Vencen en 90 días o menos',
  icono: <Clock className="h-6 w-6" aria-hidden="true" />,
}

const NEUTRO_CIRCULO = 'bg-slate-50 text-slate-400 ring-slate-100'

function Kpi({
  estado,
  valor,
  tono,
}: {
  estado: string
  tipo: string
  valor: number
  tono: Tono
}): ReactElement {
  const encendido = valor > 0

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${
            encendido ? tono.circulo : NEUTRO_CIRCULO
          }`}
        >
          {tono.icono}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight text-ink">{estado}</p>
          <p className="mt-1 text-xs text-ink-soft">{tono.descripcion}</p>
        </div>
        <p
          className={`font-display text-5xl leading-none tabular-nums ${
            encendido ? `font-semibold ${tono.numero}` : 'font-medium text-slate-300'
          }`}
        >
          {valor}
        </p>
      </div>
    </div>
  )
}

export function KpiRiesgo({ resumen }: { resumen: DashboardResumen }): ReactElement {
  const { productos, licencias } = resumen

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        estado="Productos vencidos"
        tipo="productos"
        valor={productos.vencido}
        tono={VENCIDO}
      />
      <Kpi
        estado="Licencias vencidas"
        tipo="licencias"
        valor={licencias.vencido}
        tono={VENCIDO}
      />
      <Kpi
        estado="Productos por vencer"
        tipo="productos"
        valor={productos.porVencer}
        tono={POR_VENCER}
      />
      <Kpi
        estado="Licencias por vencer"
        tipo="licencias"
        valor={licencias.porVencer}
        tono={POR_VENCER}
      />
    </div>
  )
}
