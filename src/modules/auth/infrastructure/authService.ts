import type { AuthError } from '@supabase/supabase-js'
import { supabase } from '../../../core/supabase/client'
import { invokeFunction } from '../../../core/supabase/invokeFunction'

export type AuthResult = { ok: true } | { ok: false; message: string }

/** Claves de error de Supabase Auth → mensaje para el usuario. Lo no listado cae en el genérico. */
const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  user_banned: 'Esta cuenta está suspendida. Contacta a un administrador.',
  email_not_confirmed: 'Aún no has aceptado tu invitación. Revisa tu correo.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  session_not_found: 'Tu sesión terminó. Vuelve a iniciar sesión.',
}

const GENERIC = 'No se pudo completar la acción. Inténtalo de nuevo.'

const failure = (error: AuthError): AuthResult => ({
  ok: false,
  message: (error.code && MESSAGES[error.code]) || GENERIC,
})

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return error ? failure(error) : { ok: true }
}

/** Errores de `updateUser({ password })` → mensaje. `same_password` cubre «distinta de la temporal». */
const PASSWORD_MESSAGES: Record<string, string> = {
  same_password: 'La contraseña nueva debe ser distinta de la actual (la temporal).',
  weak_password: 'La contraseña es demasiado débil o aparece en filtraciones conocidas. Elige otra.',
  reauthentication_needed: 'Por seguridad, cierra sesión y vuelve a entrar con tu contraseña temporal.',
}

/** Paso 1 del cambio obligatorio: fija la contraseña nueva. */
export async function changePassword(password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.updateUser({ password })
  if (!error) return { ok: true }
  return { ok: false, message: (error.code && (PASSWORD_MESSAGES[error.code] ?? MESSAGES[error.code])) || GENERIC }
}

/**
 * Paso 2: el servidor baja la bandera `must_change_password` (solo él puede escribirla; 409 si aún no detecta el
 * cambio) y se refresca la sesión para que el JWT ya no la traiga. Se puede repetir sin volver al paso 1.
 */
export async function finishPasswordChange(): Promise<AuthResult> {
  const cleared = await invokeFunction<{ cleared: boolean }>('clearPasswordChangeFlag')
  if ('error' in cleared) return { ok: false, message: cleared.error.message }
  const { error } = await supabase.auth.refreshSession()
  if (error) return failure(error)
  return { ok: true }
}
