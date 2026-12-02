import type { ButtonHTMLAttributes, ReactElement } from 'react'

type Variante = 'primary' | 'secondary' | 'danger'

const estilos: Record<Variante, string> = {
  primary:
    'bg-brand-600 text-white shadow-soft hover:bg-brand-700 active:bg-brand-800 focus-visible:ring-brand-500/25',
  secondary:
    'border border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50 focus-visible:ring-brand-500/20',
  danger:
    'bg-red-600 text-white shadow-soft hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500/25',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variante }

export function Button({ variant = 'primary', className = '', ...props }: Props): ReactElement {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50 ${estilos[variant]} ${className}`}
      {...props}
    />
  )
}
