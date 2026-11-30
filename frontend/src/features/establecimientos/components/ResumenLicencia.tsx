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
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {etiqueta}
      </dt>
      <dd className="mt-0.5 text-sm text-slate-800">{children}</dd>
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
      <div className="rounded-md border border-dashed border-slate-300 bg-white p-4">
        <p className="font-medium text-slate-700">Sin licencia sanitaria</p>
        <p className="mt-1 text-sm text-slate-500">
          No se asignó una licencia a este establecimiento porque ninguna regla aplicó.
        </p>
      </div>
    )
  }

  const { tipoDocumento } = licencia

  return (
    <div className="flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <EstadoBadge estado={licencia.estado} />
        <p className="font-medium text-slate-800">{tipoDocumento.nombre}</p>
        <span className="text-xs text-slate-500">({tipoDocumento.codigo})</span>
      </div>

      {tipoDocumento.autoridadEmisora && (
        <p className="text-sm text-slate-600">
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
        <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">
          La licencia está sin verificar. En el panel de documento puedes indicar si
          ya la tienes.
        </p>
      )}
    </div>
  )
}
