import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ApiError, mensajeErrorBackend } from '@/shared/api/errors'
import { applyApiErrors } from '@/shared/api/applyApiErrors'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { emisionFormSchema } from './schemas'
import type { EmisionForm } from './schemas'

type Props = {
  inicial?: Partial<EmisionForm>
  textoGuardar?: string
  onGuardar: (datos: EmisionForm) => Promise<void>
  onCancelar?: () => void
}

const CAMPOS_FORMULARIO = ['numero', 'fechaEmision'] as const

export function FormularioEmision({
  inicial,
  textoGuardar = 'Guardar',
  onGuardar,
  onCancelar,
}: Props): ReactElement {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmisionForm>({
    resolver: zodResolver(emisionFormSchema),
    defaultValues: {
      numero: inicial?.numero ?? '',
      fechaEmision: inicial?.fechaEmision ?? '',
    },
  })

  const enviar = handleSubmit(async (datos) => {
    try {
      await onGuardar(datos)
    } catch (err) {
      if (err instanceof ApiError) {
        applyApiErrors<EmisionForm>(err, setError, CAMPOS_FORMULARIO)
        if (!err.errors || Object.keys(err.errors).length === 0) {
          setError('root', { message: mensajeErrorBackend(err) })
        }
      } else {
        setError('root', { message: mensajeErrorBackend(err) })
      }
    }
  })

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Input label="Número" error={errors.numero?.message} {...register('numero')} />
      <Input
        label="Fecha de emisión"
        type="date"
        error={errors.fechaEmision?.message}
        {...register('fechaEmision')}
      />
      <p className="text-xs text-slate-500">
        El vencimiento se calcula automáticamente con la vigencia del documento.
      </p>
      {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
      <div className="flex justify-end gap-2">
        {onCancelar && (
          <Button type="button" variant="secondary" onClick={onCancelar} disabled={isSubmitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : textoGuardar}
        </Button>
      </div>
    </form>
  )
}
