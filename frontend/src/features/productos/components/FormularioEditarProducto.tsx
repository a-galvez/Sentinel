import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ApiError, mensajeErrorBackend } from '@/shared/api/errors'
import { applyApiErrors } from '@/shared/api/applyApiErrors'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { editarProductoFormSchema } from '../schemas'
import type { EditarProductoForm } from '../schemas'

type Props = {
  nombreInicial: string
  onGuardar: (nombre: string) => Promise<void>
  onCancelar: () => void
}

const CAMPOS_FORMULARIO = ['nombre'] as const

// La categoría no se edita: es inmutable según el contrato.
export function FormularioEditarProducto({
  nombreInicial,
  onGuardar,
  onCancelar,
}: Props): ReactElement {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EditarProductoForm>({
    resolver: zodResolver(editarProductoFormSchema),
    defaultValues: { nombre: nombreInicial },
  })

  const enviar = handleSubmit(async ({ nombre }) => {
    try {
      await onGuardar(nombre)
    } catch (err) {
      if (err instanceof ApiError) {
        applyApiErrors<EditarProductoForm>(err, setError, CAMPOS_FORMULARIO)
        if (!err.errors || Object.keys(err.errors).length === 0) {
          setError('root', { message: mensajeErrorBackend(err) })
        }
      } else {
        setError('root', { message: 'No se pudo guardar el producto.' })
      }
    }
  })

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Input label="Nombre" error={errors.nombre?.message} {...register('nombre')} />
      {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancelar} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}
