import type { ReactElement } from 'react'

export function NotFoundPage(): ReactElement {
  return (
    <section className="mx-auto max-w-md px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">
        404
      </h1>
      <p className="mt-2 text-sm text-ink-soft">La página que buscas no existe.</p>
      <a
        href="#/"
        className="mt-6 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-brand-700"
      >
        Volver al inicio
      </a>
    </section>
  )
}
