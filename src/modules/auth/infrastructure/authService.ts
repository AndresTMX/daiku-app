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

export type ChangePasswordResult =
  | { ok: true }
  /** `notRequired`: el servidor dice que ya no hay cambio pendiente (409); la UI redirige a inicio. */
  | { ok: false; message: string; notRequired?: boolean; fields?: Record<string, string> }

const SAME_PASSWORD = 'La contraseña nueva debe ser distinta de la temporal.'
const RELOGIN_FAILED = 'Contraseña actualizada, pero no se pudo iniciar la sesión. Inicia sesión con tu contraseña nueva.'

/**
 * Cambio obligatorio: una sola operación en el servidor (valida, cambia y baja la bandera). Al cambiar la contraseña
 * GoTrue cierra TODAS las sesiones de la cuenta, también la actual, así que no se puede refrescar: se inicia sesión
 * de nuevo con la contraseña nueva (el correo se lee antes del cambio), lo que además trae un JWT sin la bandera.
 */
export async function changePassword(password: string): Promise<ChangePasswordResult> {
  const email = (await supabase.auth.getUser()).data.user?.email
  const result = await invokeFunction<{ changed: boolean }>('changePassword', { password })
  if ('error' in result) {
    const { key, message, fields } = result.error
    if (key === 'password_change_not_required') return { ok: false, message, notRequired: true }
    if (key === 'same_password') return { ok: false, message: SAME_PASSWORD, fields: { password: SAME_PASSWORD } }
    return fields ? { ok: false, message, fields } : { ok: false, message }
  }
  if (!email) return { ok: false, message: RELOGIN_FAILED }
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { ok: false, message: RELOGIN_FAILED }
  return { ok: true }
}
