
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from './errors'

// Convierte `PropertyName` (PascalCase de .NET) a la clave camelCase del formulario.
function aCamelCase(campo: string): string {
  return campo.charAt(0).toLowerCase() + campo.slice(1)
}

// Pinta los errores de FluentValidation (ProblemDetails.errors) en sus campos.
// - Si `campos` se omite, todo error se aplica a su campo (comportamiento previo).
// - Si `campos` se indica, los campos desconocidos para el formulario (huérfanos)
//   se agrupan en `root` para no perderse silenciosamente.
export function applyApiErrors<T extends FieldValues>(
  err: ApiError,
  setError: UseFormSetError<T>,
  campos?: readonly string[],
): void {
  const entradas = Object.entries(err.errors ?? {})
  if (entradas.length === 0) {
    setError('root', { message: err.message })
    return
  }

  const conocidos = campos ? new Set(campos) : null
  const huerfanos: string[] = []

  for (const [campo, mensajes] of entradas) {
    const nombre = aCamelCase(campo)
    if (conocidos && !conocidos.has(nombre)) {
      huerfanos.push(...mensajes)
      continue
    }
    setError(nombre as Path<T>, { message: mensajes.join('. ') })
  }

  if (huerfanos.length > 0) {
    setError('root', { message: huerfanos.join('. ') })
  }
}
