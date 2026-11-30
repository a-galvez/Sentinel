import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '@/shared/api/errors'

const MENSAJE_CONEXION = 'No se pudo conectar con el servidor.'

type Estado<T> = {
  clave: string
  intento: number
  data: T | null
  error: ApiError | null
  listo: boolean
}

export type ResultadoSolicitud<T> = {
  data: T | null
  loading: boolean
  error: ApiError | null
  recargar: () => void
}

export function useSolicitud<T>(
  clave: string,
  solicitar: () => Promise<T>,
): ResultadoSolicitud<T> {
  const [intento, setIntento] = useState(0)
  const [estado, setEstado] = useState<Estado<T>>({
    clave: '',
    intento: 0,
    data: null,
    error: null,
    listo: false,
  })

  useEffect(() => {
    // Ignora respuestas viejas si la clave cambió o se desmontó.
    let activo = true

    solicitar()
      .then((data) => {
        if (!activo) return
        setEstado({ clave, intento, data, error: null, listo: true })
      })
      .catch((err: unknown) => {
        if (!activo) return
        setEstado((anterior) => ({
          ...anterior,
          clave,
          intento,
          error:
            err instanceof ApiError ? err : new ApiError(0, MENSAJE_CONEXION),
          listo: true,
        }))
      })

    return () => {
      activo = false
    }
    // `solicitar` se recrea en cada render; `clave` resume sus parámetros.
    // Incluirlo obligaría a memoizarlo en cada llamada y facilitaría bucles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, intento])

  const recargar = useCallback(() => setIntento((n) => n + 1), [])

  const actual = estado.clave === clave && estado.intento === intento

  return {
    data: estado.data,
    loading: !(actual && estado.listo),
    error: actual ? estado.error : null,
    recargar,
  }
}
