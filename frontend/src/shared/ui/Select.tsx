import { useId } from 'react'
import type { ReactElement, ReactNode, Ref, SelectHTMLAttributes } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  error?: string
  children: ReactNode
  ref?: Ref<HTMLSelectElement>
}

export function Select({
  label,
  error,
  id,
  children,
  className = '',
  ref,
  ...props
}: Props): ReactElement {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-ink/80">
        {label}
      </label>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={`w-full appearance-none rounded-xl border bg-white py-2.5 pl-3.5 pr-10 text-sm text-ink outline-none transition focus:ring-4 ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
              : 'border-line focus:border-brand-500 focus:ring-brand-500/10'
          } ${className}`}
          aria-invalid={error ? true : undefined}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/70"
          aria-hidden="true"
        />
      </div>
      {error && (
        <span className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  )
}
