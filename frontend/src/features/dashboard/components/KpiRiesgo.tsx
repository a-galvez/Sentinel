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
  circulo: 'bg-red-100 text-red-600',
  descripcion: 'Requieren renovación',
  icono: <AlertTriangle className="h-6 w-6" aria-hidden="true" />,
}
const POR_VENCER: Tono = {
  numero: 'text-amber-600',
  circulo: 'bg-amber-100 text-amber-600',
  descripcion: 'Vencen en 90 días o menos',
  icono: <Clock className="h-6 w-6" aria-hidden="true" />,
}

const NEUTRO_CIRCULO = 'bg-slate-100 text-slate-400'

const SHADOW =
  'shadow-[shadow:rgba(50,50,93,0.25)_0px_6px_12px_-2px,rgba(0,0,0,0.3)_0px_3px_7px_-3px]'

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
    <div className={`flex flex-col gap-4 rounded-lg bg-white p-5 ${SHADOW}`}>
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
            encendido ? tono.circulo : NEUTRO_CIRCULO
          }`}
        >
          {tono.icono}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight text-slate-700">{estado}</p>
          <p className="mt-0.5 text-xs text-slate-500">{tono.descripcion}</p>
        </div>
        <p
          className={`text-5xl leading-none tabular-nums ${
            encendido ? `font-bold ${tono.numero}` : 'font-medium text-slate-300'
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