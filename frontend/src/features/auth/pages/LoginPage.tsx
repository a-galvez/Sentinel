import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, ShieldCheck } from 'lucide-react'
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

const CARACTERISTICAS = [
  {
    numero: '01',
    titulo: 'Motor de reglas y checklist automático',
    texto:
      'Evalúa la categoría del producto y genera los requisitos pendientes cuando un documento pasa a En trámite.',
  },
  {
    numero: '02',
    titulo: 'Estados y vencimientos con fecha de Honduras',
    texto:
      'Clasifica cada registro en Vigente, Por vencer, Vencido, No verificado o En trámite.',
  },
  {
    numero: '03',
    titulo: 'Bloqueos por dependencia y riesgo empresarial',
    texto:
      'Detecta documentos sin licencia vigente y resume las alertas que requieren atención.',
  },
]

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

/* Fondo del panel de bienvenida: cuadrícula + degradado suave. */
function PanelBienvenida(): ReactElement {
  return (
    <section className="relative hidden overflow-hidden rounded-[2rem] border border-brand-100/80 bg-[#eef6f2] bg-[linear-gradient(to_right,rgb(12_117_101/0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgb(12_117_101/0.07)_1px,transparent_1px)] [background-size:44px_44px] p-10 shadow-soft lg:flex lg:min-h-[calc(100vh-8rem)] lg:flex-col xl:p-12">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/70 via-white/10 to-brand-100/40"
        aria-hidden="true"
      />
      <div className="relative flex flex-1 flex-col">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
          Honduras · Control sanitario
        </p>

        <h1 className="mt-5 max-w-xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink xl:text-[2.85rem]">
          Supervisa registros sanitarios, vencimientos y riesgo regulatorio.
        </h1>

        <p className="mt-5 max-w-lg text-base leading-7 text-ink-soft">
          Retoma tu sesión para revisar licencias sanitarias, expedientes en trámite,
          bloqueos por dependencia y alertas calculadas con la fecha de Honduras.
        </p>

        <ol className="mt-9 space-y-6">
          {CARACTERISTICAS.map((c) => (
            <li key={c.numero} className="grid grid-cols-[2.25rem_1fr] gap-4">
              <span className="pt-0.5 text-sm font-semibold tabular-nums text-brand-500">
                {c.numero}.
              </span>
              <div>
                <h2 className="text-base font-semibold text-ink">{c.titulo}</h2>
                <p className="mt-1 max-w-lg text-sm leading-6 text-ink-soft">{c.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-auto pt-9">
          <div className="rounded-2xl border border-white/80 bg-white/80 p-5 shadow-soft backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Matriz Regulatoria</p>
                  <p className="text-xs text-ink-soft">Fecha oficial · Honduras (UTC-6)</p>
                </div>
              </div>
              <p className="text-xs font-semibold text-brand-600">Sistema experto</p>
            </div>

            <div className="mt-4 grid gap-4 border-t border-brand-100/80 pt-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
                  Ciclo de estados
                </p>
                <p className="mt-1 text-sm font-medium text-ink">
                  Vigente · Por vencer · Vencido
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
                  Regla de alerta y bloqueo
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink">
                  <span className="text-brand-600" aria-hidden="true">
                    ↳
                  </span>
                  90 días · Dependencia de licencia
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LoginPage(): ReactElement {
  const { estado, login, registro } = useAuth()
  const [modo, setModo] = useState<Modo>('login')

  if (estado === 'autenticado') {
    return <RedirectAInicio />
  }

  const esLogin = modo === 'login'

  return (
    <div className="relative min-h-screen overflow-hidden bg-paper">
      <div
        className="pointer-events-none absolute -right-40 top-[-12rem] h-[30rem] w-[30rem] rounded-full bg-brand-100/40 blur-3xl"
        aria-hidden="true"
      />

      <header className="relative z-10 border-b border-line/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="#/login"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20"
            aria-label="Sentinel"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-soft">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              Sentinel
            </span>
          </a>

          <p className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-soft sm:inline-flex">
            <Lock className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            Acceso seguro
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1400px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-8 lg:py-8">
        <PanelBienvenida />

        <section className="flex items-center justify-center">
          <div className="w-full max-w-[460px] rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
                <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-semibold tracking-tight text-ink">
                Sentinel
              </span>
            </div>

            <h1 className="mt-7 font-display text-2xl font-semibold tracking-tight text-ink">
              {esLogin ? 'Inicia sesión para continuar' : 'Crea tu cuenta para continuar'}
            </h1>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              {esLogin
                ? 'Accede al control de registros sanitarios y licencias sanitarias.'
                : 'Registra tu empresa y empieza a controlar tus documentos sanitarios.'}
            </p>

            <div
              className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-paper p-1"
              role="tablist"
              aria-label="Modo de acceso"
            >
              <button
                type="button"
                role="tab"
                aria-selected={esLogin}
                onClick={() => setModo('login')}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  esLogin
                    ? 'bg-white text-ink shadow-soft ring-1 ring-line/70'
                    : 'text-ink-soft hover:text-brand-700'
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!esLogin}
                onClick={() => setModo('registro')}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  !esLogin
                    ? 'bg-white text-ink shadow-soft ring-1 ring-line/70'
                    : 'text-ink-soft hover:text-brand-700'
                }`}
              >
                Crear cuenta
              </button>
            </div>

            <div className="mt-6">
              {esLogin ? (
                <FormularioLogin onEnviar={login} />
              ) : (
                <FormularioRegistro onEnviar={registro} />
              )}
            </div>
          </div>
        </section>
      </main>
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
        placeholder="nombre@empresa.com"
        error={errors.correo?.message}
        {...register('correo')}
      />
      <Input
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        placeholder="Ingresa tu contraseña"
        error={errors.password?.message}
        {...register('password')}
      />
      {errors.root && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="mt-1 w-full py-3">
        {isSubmitting ? 'Entrando…' : 'Iniciar sesión'}
      </Button>
      <p className="text-center text-xs leading-5 text-ink-soft">
        Acceso restringido al personal autorizado de la empresa.
      </p>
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
        placeholder="Ej. Farmacia Central"
        error={errors.nombreEmpresa?.message}
        {...register('nombreEmpresa')}
      />
      <Input
        label="Tu nombre"
        autoComplete="name"
        placeholder="Nombre y apellido"
        error={errors.nombre?.message}
        {...register('nombre')}
      />
      <Input
        label="Correo"
        type="email"
        autoComplete="email"
        placeholder="nombre@empresa.com"
        error={errors.correo?.message}
        {...register('correo')}
      />
      <Input
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo 6 caracteres"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label="Confirmar contraseña"
        type="password"
        autoComplete="new-password"
        placeholder="Repite la contraseña"
        error={errors.confirmarPassword?.message}
        {...register('confirmarPassword')}
      />
      {errors.root && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="mt-1 w-full py-3">
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
