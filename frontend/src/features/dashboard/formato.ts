// Formato propio del feature dashboard. `shared/lib/fechas` (F1) solo expone
// `formatearFecha` para fechas `YYYY-MM-DD`; el expediente necesita mostrar la
// marca de tiempo completa (`generadoEn`, `fechaCumplimiento`).

export function formatearFechaHora(iso: string): string {
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return iso

  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha)

  const valor = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? ''
  return `${valor('day')}/${valor('month')}/${valor('year')} ${valor('hour')}:${valor('minute')}`
}

// El backend redondea `avance.porcentaje` a un decimal; se muestra tal cual.
export function formatearPorcentaje(valor: number): string {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(1)
}
