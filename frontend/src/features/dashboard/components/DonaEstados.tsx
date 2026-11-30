import type { ReactElement } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { TotalesPorEstado } from '../schemas'

type Clave = 'vencido' | 'porVencer' | 'vigente' | 'enTramite' | 'noVerificado'

// Hex fijos: Recharts pinta con atributos SVG, no con clases de Tailwind.
const segmentos: { clave: Clave; texto: string; color: string; punto: string }[] = [
  { clave: 'vencido', texto: 'Vencido', color: '#dc2626', punto: 'bg-red-600' },
  { clave: 'porVencer', texto: 'Por vencer', color: '#f59e0b', punto: 'bg-amber-500' },
  { clave: 'vigente', texto: 'Vigente', color: '#10b981', punto: 'bg-emerald-500' },
  { clave: 'enTramite', texto: 'En trámite', color: '#0ea5e9', punto: 'bg-sky-500' },
  { clave: 'noVerificado', texto: 'No verificado', color: '#94a3b8', punto: 'bg-slate-400' },
]

export function DonaEstados({
  titulo,
  totales,
}: {
  titulo: string
  totales: TotalesPorEstado
}): ReactElement {
  const total = segmentos.reduce((suma, s) => suma + totales[s.clave], 0)

  const datos = segmentos
    .filter((s) => totales[s.clave] > 0)
    .map((s) => ({ nombre: s.texto, valor: totales[s.clave], color: s.color }))

  // Sin datos: anillo gris para que no quede vacío.
  const datosGrafico = total > 0 ? datos : [{ nombre: 'Sin datos', valor: 1, color: '#f1f5f9' }]

  return (
    <section className="rounded-lg bg-white p-5 shadow-[shadow:rgba(50,50,93,0.25)_0px_6px_12px_-2px,rgba(0,0,0,0.3)_0px_3px_7px_-3px]">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-800">{titulo}</h3>
        <span className="text-xs text-slate-600">{total} en total</span>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
        <div className="relative h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={datosGrafico}
                dataKey="valor"
                nameKey="nombre"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={datos.length > 1 ? 2 : 0}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {datosGrafico.map((d) => (
                  <Cell key={d.nombre} fill={d.color} />
                ))}
              </Pie>
              {total > 0 && <Tooltip />}
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tabular-nums text-slate-800">{total}</span>
            <span className="text-xs text-slate-500">en total</span>
          </div>
        </div>

        <ul className="flex w-full max-w-xs flex-col gap-2">
          {segmentos.map((s) => {
            const valor = totales[s.clave]
            const pct = total > 0 ? Math.round((valor / total) * 100) : 0
            return (
              <li key={s.clave} className="flex items-center gap-2 text-sm">
                <span className={`h-3 w-3 shrink-0 rounded-full ${s.punto}`} />
                <span className="flex-1 text-slate-700">{s.texto}</span>
                <span className="font-semibold tabular-nums text-slate-800">{valor}</span>
                <span className="w-10 text-right text-xs tabular-nums text-slate-500">{pct}%</span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}