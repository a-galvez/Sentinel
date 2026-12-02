import type { ReactElement, ReactNode } from 'react'
import { formatearFecha } from '@/shared/lib/fechas'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import type { LicenciaSanitaria } from '../schemas'

function textoDias(dias: number | null): string {
  if (dias === null) return 'Sin fecha de vencimiento'
  if (dias < 0) {
    const abs = Math.abs(dias)
    return `Venció hace ${abs} día${abs === 1 ? '' : 's'}`
  }
  if (dias === 0) return 'Vence hoy'
  return `Vence en ${dias} día${dias === 1 ? '' : 's'}`
}

function Dato({
  etiqueta,
  children,
}: {
  etiqueta: string
  children: ReactNode
}): ReactElement {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
        {etiqueta}
      </dt>
      <dd className="mt-0.5 text-sm text-ink">{children}</dd>
    </div>
  )
}

export function ResumenLicencia({
  licencia,
}: {
  licencia: LicenciaSanitaria | null
}): ReactElement {
  if (!licencia) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-5">
        <p className="font-semibold text-ink">Sin licencia sanitaria</p>
        <p className="mt-1 text-sm text-ink-soft">
          No se asignó una licencia a este establecimiento porque ninguna regla aplicó.
        </p>
      </div>
    )
  }

  const { tipoDocumento } = licencia

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <EstadoBadge estado={licencia.estado} />
        <p className="font-semibold text-ink">{tipoDocumento.nombre}</p>
        <span className="text-xs text-ink-soft">({tipoDocumento.codigo})</span>
      </div>

      {tipoDocumento.autoridadEmisora && (
        <p className="text-sm text-ink-soft">
          Autoridad emisora: {tipoDocumento.autoridadEmisora}
        </p>
      )}

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Dato etiqueta="Número">{licencia.numero ?? '—'}</Dato>
        <Dato etiqueta="Emisión">
          {licencia.fechaEmision ? formatearFecha(licencia.fechaEmision) : '—'}
        </Dato>
        <Dato etiqueta="Vencimiento">
          {licencia.fechaVencimiento
            ? formatearFecha(licencia.fechaVencimiento)
            : '—'}
        </Dato>
        <Dato etiqueta="Plazo">{textoDias(licencia.diasParaVencer)}</Dato>
        <Dato etiqueta="Checklist">
          {licencia.tieneChecklist ? 'Con checklist' : 'Sin checklist'}
        </Dato>
        <Dato etiqueta="Verificación">
          {licencia.requiereVerificacion ? 'Pendiente' : 'Resuelta'}
        </Dato>
      </dl>

      {licencia.requiereVerificacion && (
        <p className="rounded-xl bg-paper p-3.5 text-sm text-ink-soft">
          La licencia está sin verificar. En el panel de documento puedes indicar si
          ya la tienes.
        </p>
      )}
    </div>
  )
}
