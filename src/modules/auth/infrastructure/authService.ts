import type { AuthError } from '@supabase/supabase-js'
import { supabase } from '../../../core/supabase/client'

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
