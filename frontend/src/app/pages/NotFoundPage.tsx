import type { ReactElement } from 'react'

export function NotFoundPage(): ReactElement {
  return (
    <section className="p-8 text-center">
      <h1 className="text-2xl font-semibold text-slate-800">404</h1>
      <p className="mb-4 text-slate-500">La página que buscas no existe.</p>
      <a href="#/" className="text-sm font-medium text-teal-700 hover:underline">
        Volver al inicio
      </a>
    </section>
  )
}
