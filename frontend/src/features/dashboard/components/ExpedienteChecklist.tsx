import type { ReactElement } from 'react'
import { formatearFecha } from '@/shared/lib/fechas'
import { Table } from '@/shared/ui/Table'
import type { ColumnaTabla } from '@/shared/ui/Table'
import { formatearFechaHora, formatearPorcentaje } from '../formato'
import type { ChecklistExpediente, RequisitoExpediente } from '../schemas'

const TIPO_REQUISITO: Record<RequisitoExpediente['tipoRequisito'], string> = {
  Documento: 'Documento',
  Dato: 'Dato',
  Accion: 'Acción',
}

function EstadoRequisito({
  estado,
}: {
  estado: RequisitoExpediente['estado']
}): ReactElement {
  const clase =
    estado === 'Cumplido'
      ? 'bg-green-100 text-green-800'
      : 'bg-slate-100 text-slate-700'

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${clase}`}>
      {estado === 'Cumplido' ? 'Cumplido' : 'Pendiente'}
    </span>
  )
}

function fechaLimite(fecha: string | null): string {
  return fecha ? formatearFecha(fecha) : '—'
}

function fechaCumplimiento(fecha: string | null): string {
  return fecha ? formatearFechaHora(fecha) : '—'
}

function codigoFaltante(nombre: string, codigo: string | undefined): string {
  return codigo ? `${nombre} (${codigo})` : nombre
}

// `obligatorio` puede faltar en la respuesta (el backend aún no lo envía):
// si ningún requisito lo trae, no se muestra la columna.
function columnas(
  conObligatorio: boolean,
): ColumnaTabla<RequisitoExpediente>[] {
  const base: ColumnaTabla<RequisitoExpediente>[] = [
    { clave: 'orden', titulo: '#', render: (r) => r.orden, className: 'w-10 tabular-nums' },
    {
      clave: 'descripcion',
      titulo: 'Requisito',
      render: (r) => (
        <span className={r.obligatorio ? 'text-slate-800' : 'text-slate-600'}>
          {r.descripcion}
        </span>
      ),
    },
    { clave: 'tipo', titulo: 'Tipo', render: (r) => TIPO_REQUISITO[r.tipoRequisito] },
  ]

  if (conObligatorio) {
    base.push({
      clave: 'obligatorio',
      titulo: 'Obligatorio',
      render: (r) => (r.obligatorio ? 'Sí' : 'No'),
    })
  }

  base.push(
    { clave: 'estado', titulo: 'Estado', render: (r) => <EstadoRequisito estado={r.estado} /> },
    {
      clave: 'responsable',
      titulo: 'Responsable',
      render: (r) => r.responsable?.nombre || '—',
    },
    { clave: 'limite', titulo: 'Límite', render: (r) => fechaLimite(r.fechaLimite) },
    {
      clave: 'cumplido',
      titulo: 'Cumplido',
      render: (r) => fechaCumplimiento(r.fechaCumplimiento),
    },
  )

  return base
}

export function ExpedienteChecklist({
  checklist,
}: {
  checklist: ChecklistExpediente
}): ReactElement {
  const { avance, bloqueo, requisitos } = checklist
  const porcentaje = Math.min(100, Math.max(0, avance.porcentaje))

  return (
    <section className="flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-800">Checklist</h2>
          <p className="text-sm text-slate-500">
            {checklist.tipoDocumento.nombre} ({checklist.tipoDocumento.codigo}) · Origen:{' '}
            {checklist.origen}
          </p>
        </div>
        <p className="text-sm font-medium text-slate-700">
          {avance.cumplidos} de {avance.total} · {formatearPorcentaje(avance.porcentaje)} %
        </p>
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={avance.porcentaje}
        aria-label="Avance del checklist"
      >
        <div className="h-full rounded-full bg-teal-700" style={{ width: `${porcentaje}%` }} />
      </div>

      {bloqueo.bloqueado ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-medium">Documento bloqueado</p>
          <p className="mt-1">
            Falta una licencia emitida y no vencida de:
          </p>
          <ul className="mt-1 list-disc pl-5">
            {bloqueo.faltantes.map((faltante) => (
              <li key={faltante.codigo || faltante.tipoDocumentoId}>
                {codigoFaltante(faltante.nombre, faltante.codigo)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          Sin bloqueos: las dependencias están emitidas y no vencidas.
        </p>
      )}

      <Table
        columnas={columnas(requisitos.some((r) => r.obligatorio !== undefined))}
        filas={requisitos}
        claveDe={(r) => r.checklistRequisitoId}
        vacio="El checklist no tiene requisitos."
      />
    </section>
  )
}