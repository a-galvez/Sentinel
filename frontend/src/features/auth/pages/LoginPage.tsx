import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { navigate } from '@/app/router/types'
import { ApiError, mensajeErrorBackend } from '@/shared/api/errors'
import { applyApiErrors } from '@/shared/api/applyApiErrors'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Spinner } from '@/shared/ui/Spinner'
import { useAuth } from '../useAuth'
import { loginFormSchema, registroFormSchema } from '../schemas'
import type { LoginForm, RegistroForm } from '../schemas'

type Modo = 'login' | 'registro'

function RedirectAInicio(): ReactElement {
  useEffect(() => {
    navigate('/')
  }, [])
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  )
}

export function LoginPage(): ReactElement {
  const { estado, login, registro } = useAuth()
  const [modo, setModo] = useState<Modo>('login')

  if (estado === 'autenticado') {
    return <RedirectAInicio />
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-2xl font-semibold text-slate-800">Sentinel</h1>
      <p className="mb-6 text-sm text-slate-500">
        {modo === 'login' ? 'Inicia sesión para continuar.' : 'Crea tu cuenta y tu empresa.'}
      </p>

      <div className="mb-6 inline-flex rounded-md border border-slate-300 p-1">
        <button
          type="button"
          onClick={() => setModo('login')}
          className={`rounded px-3 py-1 text-sm font-medium ${
            modo === 'login' ? 'bg-teal-700 text-white' : 'text-slate-600'
          }`}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          onClick={() => setModo('registro')}
          className={`rounded px-3 py-1 text-sm font-medium ${
            modo === 'registro' ? 'bg-teal-700 text-white' : 'text-slate-600'
          }`}
        >
          Crear cuenta
        </button>
      </div>

      {modo === 'login' ? (
        <FormularioLogin onEnviar={login} />
      ) : (
        <FormularioRegistro onEnviar={registro} />
      )}
    </div>
  )
}

function mensajeRaiz(err: unknown): string {
  return mensajeErrorBackend(err)
}

const CAMPOS_LOGIN = ['correo', 'password'] as const
const CAMPOS_REGISTRO = [
  'nombreEmpresa',
  'nombre',
  'correo',
  'password',
  'confirmarPassword',
] as const

function FormularioLogin({
  onEnviar,
}: {
  onEnviar: (d: LoginForm) => Promise<void>
}): ReactElement {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { correo: '', password: '' },
  })

  const enviar = handleSubmit(async (data) => {
    try {
      await onEnviar(data)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError('root', { message: err.message })
        } else {
          applyApiErrors<LoginForm>(err, setError, CAMPOS_LOGIN)
          if (!err.errors || Object.keys(err.errors).length === 0) {
            setError('root', { message: err.message })
          }
        }
      } else {
        setError('root', { message: mensajeRaiz(err) })
      }
    }
  })

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Input
        label="Correo"
        type="email"
        autoComplete="email"
        error={errors.correo?.message}
        {...register('correo')}
      />
      <Input
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Entrando…' : 'Iniciar sesión'}
      </Button>
    </form>
  )
}

function FormularioRegistro({
  onEnviar,
}: {
  onEnviar: (d: RegistroForm) => Promise<void>
}): ReactElement {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistroForm>({
    resolver: zodResolver(registroFormSchema),
    defaultValues: {
      nombreEmpresa: '',
      nombre: '',
      correo: '',
      password: '',
      confirmarPassword: '',
    },
  })

  const enviar = handleSubmit(async (data) => {
    try {
      await onEnviar(data)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setError('root', { message: err.message })
        } else {
          applyApiErrors<RegistroForm>(err, setError, CAMPOS_REGISTRO)
          if (!err.errors || Object.keys(err.errors).length === 0) {
            setError('root', { message: err.message })
          }
        }
      } else {
        setError('root', { message: mensajeRaiz(err) })
      }
    }
  })

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Input
        label="Nombre de la empresa"
        error={errors.nombreEmpresa?.message}
        {...register('nombreEmpresa')}
      />
      <Input
        label="Tu nombre"
        autoComplete="name"
        error={errors.nombre?.message}
        {...register('nombre')}
      />
      <Input
        label="Correo"
        type="email"
        autoComplete="email"
        error={errors.correo?.message}
        {...register('correo')}
      />
      <Input
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label="Confirmar contraseña"
        type="password"
        autoComplete="new-password"
        error={errors.confirmarPassword?.message}
        {...register('confirmarPassword')}
      />
      {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
