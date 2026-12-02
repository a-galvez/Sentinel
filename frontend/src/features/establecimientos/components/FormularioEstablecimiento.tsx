import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { applyApiErrors } from '@/shared/api/applyApiErrors'
import { ApiError, mensajeErrorBackend } from '@/shared/api/errors'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { crearEstablecimiento, listarTiposEstablecimiento } from '../api'
import { crearEstablecimientoFormSchema } from '../schemas'
import type {
  CrearEstablecimientoForm,
  EstablecimientoCreadoResponse,
} from '../schemas'
import { useSolicitud } from '../useSolicitud'

type Props = {
  onCreado: (respuesta: EstablecimientoCreadoResponse) => void
  onCancelar: () => void
}

const CAMPOS_FORMULARIO = ['nombre', 'tipoEstablecimientoId', 'ubicacion'] as const

export function FormularioEstablecimiento({
  onCreado,
  onCancelar,
}: Props): ReactElement {
  const {
    data: tipos,
    loading: cargandoTipos,
    error: errorTipos,
    recargar: recargarTipos,
  } = useSolicitud('tipos-establecimiento', listarTiposEstablecimiento)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CrearEstablecimientoForm>({
    resolver: zodResolver(crearEstablecimientoFormSchema),
    defaultValues: {
      nombre: '',
      tipoEstablecimientoId: '',
      ubicacion: '',
    },
  })

  const sinTipos =
    !cargandoTipos && !errorTipos && (tipos?.length ?? 0) === 0

  const enviar = handleSubmit(async (datos) => {
    try {
      const respuesta = await crearEstablecimiento(datos)
      onCreado(respuesta)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400) {
          applyApiErrors<CrearEstablecimientoForm>(err, setError, CAMPOS_FORMULARIO)
        } else {
          setError('root', { message: mensajeErrorBackend(err) })
        }
      } else {
        setError('root', {
          message: mensajeErrorBackend(err),
        })
      }
    }
  })

  return (
    <form
      onSubmit={enviar}
      noValidate
      aria-labelledby="titulo-nuevo-establecimiento"
      className="flex w-full flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <h2
        id="titulo-nuevo-establecimiento"
        className="font-display text-lg font-semibold tracking-tight text-ink"
      >
        Nuevo establecimiento
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nombre"
          placeholder="Ej. Bodega Principal"
          maxLength={200}
          className="w-full"
          error={errors.nombre?.message}
          {...register('nombre')}
        />

        <Select
          label="Tipo de establecimiento"
          className="w-full"
          disabled={cargandoTipos || Boolean(errorTipos) || sinTipos}
          error={errors.tipoEstablecimientoId?.message}
          {...register('tipoEstablecimientoId')}
        >
          <option value="">
            {cargandoTipos ? 'Cargando tipos…' : 'Selecciona un tipo'}
          </option>
          {tipos?.map((tipo) => (
            <option key={tipo.id} value={String(tipo.id)}>
              {tipo.nombre}
            </option>
          ))}
        </Select>
      </div>

      {errorTipos && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 border-l-4 border-l-red-400 bg-red-50/60 p-3 text-sm text-ink-soft"
        >
          <p className="font-semibold text-red-700">
            No se pudieron cargar los tipos de establecimiento.
          </p>
          <Button type="button" variant="secondary" onClick={recargarTipos}>
            Reintentar
          </Button>
        </div>
      )}

      {sinTipos && (
        <p className="text-sm text-amber-700">
          No hay tipos de establecimiento disponibles. Intenta más tarde.
        </p>
      )}

      <Input
        label="Ubicación"
        placeholder="Ej. Tegucigalpa, Col. Palmira"
        maxLength={300}
        className="w-full"
        error={errors.ubicacion?.message}
        {...register('ubicacion')}
      />

      {errors.root && (
        <p role="alert" className="text-sm text-red-700">
          {errors.root.message}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancelar}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={
            isSubmitting || cargandoTipos || Boolean(errorTipos) || sinTipos
          }
        >
          {isSubmitting ? 'Guardando…' : 'Guardar establecimiento'}
        </Button>
      </div>
    </form>
  )
}
