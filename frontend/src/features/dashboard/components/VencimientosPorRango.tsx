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
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <h3 className="mb-4 font-display text-base font-semibold tracking-tight text-ink">
        Vencimientos por rango
      </h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5eeea" />
            <XAxis dataKey="rango" tickLine={false} axisLine={false} fontSize={12} stroke="#55706f" />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              stroke="#55706f"
            />
            <Tooltip
              cursor={{ fill: '#eef8f5' }}
              contentStyle={{
                borderRadius: 12,
                borderColor: '#dce7e2',
                boxShadow: '0 8px 24px -18px rgb(18 42 44 / 0.35)',
              }}
            />
            <Legend iconType="circle" />
            <Bar dataKey="Productos" stackId="a" fill="#0c7565" />
            <Bar dataKey="Licencias" stackId="a" fill="#8fd2c5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
