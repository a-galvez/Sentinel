import type { ReactElement } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { TotalesPorEstado } from '../schemas'

type Clave = 'vencido' | 'porVencer' | 'vigente' | 'enTramite' | 'noVerificado'

// Hex fijos: Recharts pinta con atributos SVG, no con clases de Tailwind.
const segmentos: { clave: Clave; texto: string; color: string; punto: string }[] = [
  { clave: 'vencido', texto: 'Vencido', color: '#dc2626', punto: 'bg-red-600' },
  { clave: 'porVencer', texto: 'Por vencer', color: '#f59e0b', punto: 'bg-amber-500' },
  { clave: 'vigente', texto: 'Vigente', color: '#0c7565', punto: 'bg-brand-600' },
  { clave: 'enTramite', texto: 'En trámite', color: '#0284c7', punto: 'bg-sky-600' },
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
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h3 className="font-display text-base font-semibold tracking-tight text-ink">{titulo}</h3>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
          {total} en total
        </span>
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
            <span className="font-display text-3xl font-semibold tabular-nums text-ink">{total}</span>
            <span className="text-xs text-ink-soft">en total</span>
          </div>
        </div>

        <ul className="flex w-full max-w-xs flex-col gap-2">
          {segmentos.map((s) => {
            const valor = totales[s.clave]
            const pct = total > 0 ? Math.round((valor / total) * 100) : 0
            return (
              <li key={s.clave} className="flex items-center gap-2 text-sm">
                <span className={`h-3 w-3 shrink-0 rounded-full ${s.punto}`} />
                <span className="flex-1 text-ink-soft">{s.texto}</span>
                <span className="font-semibold tabular-nums text-ink">{valor}</span>
                <span className="w-10 text-right text-xs tabular-nums text-ink-soft">{pct}%</span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
