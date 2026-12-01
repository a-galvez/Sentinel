import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ApiError, mensajeErrorBackend } from '@/shared/api/errors'
import { applyApiErrors } from '@/shared/api/applyApiErrors'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { crearProductoFormSchema } from '../schemas'
import type { CatalogoItem, CrearProductoForm, CrearProductoFormInput } from '../schemas'

type Props = {
  categorias: CatalogoItem[]
  onGuardar: (datos: CrearProductoForm) => Promise<void>
  onCancelar: () => void
}

const CAMPOS_FORMULARIO = ['nombre', 'categoriaProductoId'] as const

export function FormularioCrearProducto({
  categorias,
  onGuardar,
  onCancelar,
}: Props): ReactElement {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CrearProductoFormInput, unknown, CrearProductoForm>({
    resolver: zodResolver(crearProductoFormSchema),
    defaultValues: { nombre: '', categoriaProductoId: 0 },
  })

  const enviar = handleSubmit(async (datos) => {
    try {
      await onGuardar(datos)
    } catch (err) {
      if (err instanceof ApiError) {
        applyApiErrors<CrearProductoFormInput>(err, setError, CAMPOS_FORMULARIO)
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
      <Input
        label="Nombre"
        placeholder="Paracetamol 500 mg"
        error={errors.nombre?.message}
        {...register('nombre')}
      />
      <Select
        label="Categoría"
        error={errors.categoriaProductoId?.message}
        {...register('categoriaProductoId', { valueAsNumber: true })}
      >
        <option value={0}>Selecciona una categoría</option>
        {categorias.map((categoria) => (
          <option key={categoria.id} value={categoria.id}>
            {categoria.nombre}
          </option>
        ))}
      </Select>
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
