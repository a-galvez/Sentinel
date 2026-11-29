import type { ReactElement } from 'react'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import { formatearFecha } from '@/shared/lib/fechas'
import type { RegistroSanitario } from '../schemas'

type Props = { registro: RegistroSanitario | null }

export function TarjetaRegistro({ registro }: Props): ReactElement {
  if (!registro) {
    return (
      <section className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
        <p className="font-medium text-slate-800">Sin registro sanitario</p>
        <p>
          Este producto se guardó sin registro porque no existe una regla que aplique a su
          categoría.
        </p>
      </section>
    )
  }

  const documento = registro.tipoDocumento

  return (
    <section className="rounded-md border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-800">Registro sanitario</h2>
        <EstadoBadge estado={registro.estado} />
      </div>

      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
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
      <dt className="text-xs uppercase tracking-wide text-slate-500">{etiqueta}</dt>
      <dd className="text-slate-800">{valor}</dd>
    </div>
  )
}
