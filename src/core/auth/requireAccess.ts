import { redirect, type LoaderFunction } from 'react-router'
import { supabase } from '../supabase/client'
import { isAllowed, type Access } from './access'
import { loadPermissions } from './loadPermissions'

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

    const { data } = await supabase.auth.getClaims()
    if (!data?.claims) {
      const url = new URL(request.url)
      throw redirect(loginPath(url.pathname + url.search))
    }
    if (access === 'authenticated') return null

    const granted = await loadPermissions()
    if (!isAllowed(access, granted)) {
      throw new Response('Forbidden', { status: 403, statusText: 'Forbidden' })
    }
    return null
  }
}
