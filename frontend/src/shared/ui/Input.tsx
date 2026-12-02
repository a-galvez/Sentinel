import { useId, useState } from 'react'
import type { InputHTMLAttributes, ReactElement, Ref } from 'react'
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  ref?: Ref<HTMLInputElement>
}

export function Input({
  label,
  error,
  id,
  className = '',
  type = 'text',
  ref,
  ...props
}: Props): ReactElement {
  const autoId = useId()
  const inputId = id ?? autoId
  const [visible, setVisible] = useState(false)
  const esPassword = type === 'password'
  const esCorreo = props.autoComplete === 'email' || type === 'email'

  const icono = esPassword ? (
    <Lock className="h-4 w-4" aria-hidden="true" />
  ) : esCorreo ? (
    <Mail className="h-4 w-4" aria-hidden="true" />
  ) : null

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-ink/80">
        {label}
      </label>
      <div className="relative">
        {icono && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-ink-soft/70">
            {icono}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={esPassword && visible ? 'text' : type}
          className={`w-full rounded-xl border bg-white py-2.5 text-sm text-ink shadow-[inset_0_1px_0_rgb(18_42_44/0.02)] outline-none transition placeholder:text-ink-soft/60 focus:ring-4 ${
            icono ? 'pl-10' : 'pl-3.5'
          } ${esPassword ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
              : 'border-line focus:border-brand-500 focus:ring-brand-500/10'
          } ${className}`}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {esPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute inset-y-0 right-0 flex items-center rounded-r-xl px-3.5 text-ink-soft/70 transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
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
