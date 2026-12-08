import { redirect, type LoaderFunction } from 'react-router'
import { supabase } from '../supabase/client'
import { isAllowed, type Access } from './access'
import { loadPermissions } from './loadPermissions'
import { passwordChangeRedirect } from './passwordChange'

/** URL del login con el destino original, para volver tras autenticarse. */
export function loginPath(next: string): string {
  return next === '/' ? '/auth/login' : `/auth/login?next=${encodeURIComponent(next)}`
}

/**
 * Guard de una ruta, para usar en su `loader`. Sin sesión redirige al login; con sesión pero sin permiso
 * lanza un 403 que la pantalla de error de la zona muestra en su sitio (no una redirección muda).
 * `getClaims()` valida el JWT (con claves asimétricas, en local). No es una barrera: la BD decide igual.
 */
export function requireAccess(access: Access): LoaderFunction {
  return async ({ request }) => {
    if (access === 'public') return null

    const url = new URL(request.url)
    const { data } = await supabase.auth.getClaims()
    if (!data?.claims) {
      throw redirect(loginPath(url.pathname + url.search))
    }

    // Cambio de contraseña obligatorio: va aquí, en el guard de TODA ruta no pública, porque es el único punto
    // por el que pasa cualquier navegación (layout y pantallas hijas). Va antes de los permisos para no cargarlos
    // en falso y es fail-closed: sin claims ya se fue al login, y solo `must_change_password === true` desvía.
    // La pantalla de cambio queda exenta por su ruta (ver `passwordChangeRedirect`), así que no hay bucle.
    const target = passwordChangeRedirect(data.claims, url.pathname, url.pathname + url.search)
    if (target) throw redirect(target)

    if (access === 'authenticated') return null

    const granted = await loadPermissions()
    if (!isAllowed(access, granted)) {
      throw new Response('Forbidden', { status: 403, statusText: 'Forbidden' })
    }
    return null
  }
}
