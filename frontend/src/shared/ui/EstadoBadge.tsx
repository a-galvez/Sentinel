import type { ReactElement } from 'react'
import type { EstadoVencimiento } from '@/shared/lib/estados'

const config: Record<EstadoVencimiento, { texto: string; clase: string }> = {
  NoVerificado: { texto: 'No verificado', clase: 'bg-slate-100 text-slate-600 ring-slate-200' },
  EnTramite: { texto: 'En trámite', clase: 'bg-sky-50 text-sky-700 ring-sky-200' },
  Vigente: { texto: 'Vigente', clase: 'bg-brand-50 text-brand-700 ring-brand-200' },
  PorVencer: { texto: 'Por vencer', clase: 'bg-amber-50 text-amber-700 ring-amber-200' },
  Vencido: { texto: 'Vencido', clase: 'bg-red-50 text-red-700 ring-red-200' },
}

export function EstadoBadge({ estado }: { estado: EstadoVencimiento }): ReactElement {
  const { texto, clase } = config[estado]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${clase}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {texto}
    </span>
  )
}
