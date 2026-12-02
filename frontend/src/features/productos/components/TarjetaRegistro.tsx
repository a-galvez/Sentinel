import type { ReactElement } from 'react'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import { formatearFecha } from '@/shared/lib/fechas'
import type { RegistroSanitario } from '../schemas'

type Props = { registro: RegistroSanitario | null }

export function TarjetaRegistro({ registro }: Props): ReactElement {
  if (!registro) {
    return (
      <section className="rounded-2xl border border-dashed border-line bg-white p-5 text-sm text-ink-soft">
        <p className="font-semibold text-ink">Sin registro sanitario</p>
        <p>
          Este producto se guardó sin registro porque no existe una regla que aplique a su
          categoría.
        </p>
      </section>
    )
  }

  const documento = registro.tipoDocumento

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold tracking-tight text-ink">
          Registro sanitario
        </h2>
        <EstadoBadge estado={registro.estado} />
      </div>

      <dl className="grid gap-x-6 gap-y-3.5 text-sm sm:grid-cols-2">
        <Dato
          etiqueta="Documento"
          valor={documento ? `${documento.nombre} (${documento.codigo})` : '—'}
        />
        <Dato etiqueta="Autoridad emisora" valor={documento?.autoridadEmisora ?? '—'} />
        <Dato etiqueta="Número" valor={registro.numero ?? '—'} />
        <Dato
          etiqueta="Vigencia"
          valor={documento ? `${documento.vigenciaMeses} meses` : '—'}
        />
        <Dato
          etiqueta="Emisión"
          valor={registro.fechaEmision ? formatearFecha(registro.fechaEmision) : '—'}
        />
        <Dato
          etiqueta="Vencimiento"
          valor={registro.fechaVencimiento ? formatearFecha(registro.fechaVencimiento) : '—'}
        />
        <Dato
          etiqueta="Días para vencer"
          valor={registro.diasParaVencer !== null ? String(registro.diasParaVencer) : '—'}
        />
        <Dato etiqueta="Checklist" valor={registro.tieneChecklist ? 'Sí' : 'No'} />
      </dl>
    </section>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }): ReactElement {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
        {etiqueta}
      </dt>
      <dd className="mt-0.5 text-ink">{valor}</dd>
    </div>
  )
}
