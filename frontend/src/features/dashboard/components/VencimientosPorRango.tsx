import type { ReactElement } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AlertasResponse } from '../schemas'

export function VencimientosPorRango({ alertas }: { alertas: AlertasResponse }): ReactElement {
  const grupos = [
    { rango: 'Vencidos', items: alertas.vencidos },
    { rango: '0-30 días', items: alertas.hasta30Dias },
    { rango: '31-60 días', items: alertas.de31A60Dias },
    { rango: '61-90 días', items: alertas.de61A90Dias },
  ]

  const datos = grupos.map((g) => ({
    rango: g.rango,
    Productos: g.items.filter((a) => a.tipo === 'Producto').length,
    Licencias: g.items.filter((a) => a.tipo === 'Licencia').length,
  }))

  return (
    <section className="rounded-lg bg-white p-5 shadow-[shadow:rgba(50,50,93,0.25)_0px_6px_12px_-2px,rgba(0,0,0,0.3)_0px_3px_7px_-3px]">
      <h3 className="mb-4 text-base font-semibold text-slate-800">Vencimientos por rango</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="rango" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} />
            <Legend iconType="circle" />
            <Bar dataKey="Productos" stackId="a" fill="#0f766e" />
            <Bar dataKey="Licencias" stackId="a" fill="#5eead4" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}