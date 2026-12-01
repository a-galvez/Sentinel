
export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

// Une en un solo texto los mensajes de FluentValidation (ProblemDetails.errors)
// más el mensaje general, para mostrarlos en un banner global.
export function mensajeErrorBackend(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'No se pudo conectar con el servidor.'
  }

  const sueltos = Object.values(error.errors ?? {})
    .flat()
    .filter((msg) => msg.trim().length > 0)

  if (sueltos.length === 0) return error.message

  return [error.message, ...sueltos].join(' | ')
}
