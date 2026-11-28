import { z } from 'zod'

// --- Respuestas del backend ---
// .loose(): ASP.NET serializa las propiedades get-only en PascalCase;
// no queremos que el parseo falle por eso.

export const tokensSchema = z.looseObject({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiraEn: z.string(),
})

export const usuarioActualSchema = z.looseObject({
  usuarioId: z.string(),
  nombre: z.string(),
  correo: z.string(),
  empresa: z.looseObject({
    empresaId: z.string(),
    nombre: z.string(),
  }),
})

export const sesionSchema = z.looseObject({
  tokens: tokensSchema,
  usuario: usuarioActualSchema,
})

export type Tokens = z.infer<typeof tokensSchema>
export type UsuarioActual = z.infer<typeof usuarioActualSchema>
export type Sesion = z.infer<typeof sesionSchema>

// --- Formularios ---

export const loginFormSchema = z.object({
  correo: z
    .string()
    .min(1, 'Ingresa tu correo.')
    .max(254, 'El correo no puede superar 254 caracteres.')
    .email('Ingresa un correo válido.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
})

export const registroFormSchema = z
  .object({
    nombreEmpresa: z
      .string()
      .min(1, 'Ingresa el nombre de la empresa.')
      .max(200, 'El nombre de la empresa no puede superar 200 caracteres.'),
    nombre: z
      .string()
      .min(1, 'Ingresa tu nombre.')
      .max(150, 'El nombre no puede superar 150 caracteres.'),
    correo: z
      .string()
      .min(1, 'Ingresa tu correo.')
      .max(254, 'El correo no puede superar 254 caracteres.')
      .email('Ingresa un correo válido.'),
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .max(128, 'La contraseña no puede superar 128 caracteres.'),
    confirmarPassword: z.string().min(1, 'Confirma la contraseña.'),
  })
  .refine((d) => d.password === d.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  })

export type LoginForm = z.infer<typeof loginFormSchema>
export type RegistroForm = z.infer<typeof registroFormSchema>
