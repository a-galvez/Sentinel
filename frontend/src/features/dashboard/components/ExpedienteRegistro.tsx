import type { ReactElement } from 'react'
import { formatearFecha } from '@/shared/lib/fechas'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import type { RegistroSanitarioExpediente } from '../schemas'

type Props = { registro: RegistroSanitarioExpediente | null }

export function ExpedienteRegistro({ registro }: Props): ReactElement {
  if (!registro) {
    return (
      <section className="rounded-2xl border border-dashed border-line bg-white p-5 text-sm text-ink-soft">
        <h2 className="font-display text-base font-semibold text-ink">Sin registro sanitario</h2>
        <p>
          Este producto se guardó sin registro porque no existe una regla que aplique a su
          categoría.
        </p>
      </section>
    )
  }

  const documento = registro.tipoDocumento

  // Un registro puede no tener tipo de documento todavía (null en el backend).
  if (!documento) {
    return (
      <section className="rounded-2xl border border-dashed border-line bg-white p-5 text-sm text-ink-soft">
        <h2 className="font-display text-base font-semibold text-ink">Registro en trámite</h2>
        <p>Aún no se ha definido el documento de este registro sanitario.</p>
        <div className="mt-3">
          <EstadoBadge estado={registro.estado} />
        </div>
      </section>
    )
  }

  const dias = registro.diasParaVencer
  const diasVencido = dias !== null && dias < 0 ? Math.abs(dias) : null

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold tracking-tight text-ink">
          {documento.nombre}
        </h2>
        <EstadoBadge estado={registro.estado} />
      </div>

      {registro.requiereVerificacion && (
        <p className="mb-4 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink-soft">
          Aún no se indicó si la empresa ya cuenta con este documento.
        </p>
      )}

      <dl className="grid gap-x-6 gap-y-3.5 text-sm sm:grid-cols-2">
        <Dato
          etiqueta="Documento"
          valor={`${documento.nombre} (${documento.codigo})`}
        />
        <Dato etiqueta="Autoridad emisora" valor={documento.autoridadEmisora || '—'} />
        <Dato etiqueta="Base legal" valor={documento.baseLegal || '—'} />
        <Dato etiqueta="Número" valor={registro.numero ?? '—'} />
        <Dato etiqueta="Vigencia" valor={`${documento.vigenciaMeses} meses`} />
        <Dato
          etiqueta="Emisión"
          valor={registro.fechaEmision ? formatearFecha(registro.fechaEmision) : '—'}
        />
        <Dato
          etiqueta="Vencimiento"
          valor={registro.fechaVencimiento ? formatearFecha(registro.fechaVencimiento) : '—'}
        />
        {diasVencido === null && (
          <Dato
            etiqueta="Días para vencer"
            valor={dias !== null ? String(dias) : '—'}
          />
        )}
        <Dato
          etiqueta="Requiere verificación"
          valor={registro.requiereVerificacion ? 'Sí' : 'No'}
        />
        <Dato etiqueta="Checklist" valor={registro.tieneChecklist ? 'Sí' : 'No'} />
      </dl>

      {diasVencido !== null && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
          El documento "{documento.nombre}" lleva {diasVencido}{' '}
          {diasVencido === 1 ? 'día' : 'días'} vencido.
        </p>
      )}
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
