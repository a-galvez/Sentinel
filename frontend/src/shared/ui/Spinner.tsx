import type { ReactElement } from 'react'

export function Spinner(): ReactElement {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className="flex items-center gap-3 text-sm font-medium text-ink-soft"
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-100 border-t-brand-600" />
      Cargando…
    </div>
  )
}
