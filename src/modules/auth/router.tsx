import { redirect, type LoaderFunction, type RouteObject } from 'react-router'
import { accessRoute } from '../../core/auth/accessRoute'
import { PASSWORD_CHANGE_PATH, mustChangePassword } from '../../core/auth/passwordChange'
import { safeNextPath } from '../../core/auth/safeNextPath'
import { supabase } from '../../core/supabase/client'
import { ChangePasswordPage } from './presentation/pages/ChangePasswordPage'
import { LoginPage } from './presentation/pages/LoginPage'

/** Quien ya tiene sesión no necesita el login: va a su destino. */
const redirectIfSignedIn: LoaderFunction = async ({ request }) => {
  const { data } = await supabase.auth.getClaims()
  if (data?.claims) throw redirect(safeNextPath(new URL(request.url).searchParams.get('next')))
  return null
}

/** Sin la bandera no hay nada que cambiar: quien llega aquí a mano (o tras cambiarla) va a su destino. */
const redirectIfNothingToChange: LoaderFunction = async ({ request }) => {
  const { data } = await supabase.auth.getClaims()
  if (!mustChangePassword(data?.claims)) throw redirect(safeNextPath(new URL(request.url).searchParams.get('next')))
  return null
}

/**
 * Pantallas de acceso: a pantalla completa, fuera del layout con menú. Aceptar invitación y recuperar
 * contraseña se añaden con la Edge Function `inviteUser` y el SMTP de producción.
 * `/cambiar-contrasena` exige sesión (`authenticated`); el guard de `requireAccess` es lo que manda ahí a quien
 * tiene `must_change_password`, y esta ruta queda exenta por su propio path.
 */
export const authRoutes: RouteObject[] = [
  accessRoute('public', { path: '/auth/login', element: <LoginPage />, loader: redirectIfSignedIn }),
  accessRoute('authenticated', { path: PASSWORD_CHANGE_PATH, element: <ChangePasswordPage />, loader: redirectIfNothingToChange }),
]
