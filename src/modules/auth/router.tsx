import { redirect, type LoaderFunction, type RouteObject } from 'react-router'
import { accessRoute } from '../../core/auth/accessRoute'
import { safeNextPath } from '../../core/auth/safeNextPath'
import { supabase } from '../../core/supabase/client'
import { LoginPage } from './presentation/pages/LoginPage'

/** Quien ya tiene sesión no necesita el login: va a su destino. */
const redirectIfSignedIn: LoaderFunction = async ({ request }) => {
  const { data } = await supabase.auth.getClaims()
  if (data?.claims) throw redirect(safeNextPath(new URL(request.url).searchParams.get('next')))
  return null
}

/**
 * Pantallas de acceso: a pantalla completa, fuera del layout con menú. Aceptar invitación y recuperar
 * contraseña se añaden con la Edge Function `inviteUser` y el SMTP de producción.
 */
export const authRoutes: RouteObject[] = [
  accessRoute('public', { path: '/auth/login', element: <LoginPage />, loader: redirectIfSignedIn }),
]
