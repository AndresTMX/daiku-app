import { safeNextPath } from './safeNextPath'

/** Pantalla del cambio obligatorio de contraseña. Vive fuera del layout y fuera de `/auth` (ver `requireAccess`). */
export const PASSWORD_CHANGE_PATH = '/cambiar-contrasena'

/** Lo mínimo que se lee de los claims del JWT: la bandera la escribe solo el servidor en `app_metadata`. */
export interface PasswordClaims {
  app_metadata?: unknown
}

/** Estricto: solo `true` (booleano) obliga al cambio; ausente, nulo o cualquier otro valor no. */
export function mustChangePassword(claims: PasswordClaims | null | undefined): boolean {
  const meta = claims?.app_metadata
  return typeof meta === 'object' && meta !== null && (meta as Record<string, unknown>).must_change_password === true
}

/** `/cambiar-contrasena?next=…`, con el destino original ya validado (nunca apunta a esta misma pantalla). */
export function passwordChangePath(next: string): string {
  const safe = safeNextPath(next)
  return safe === '/' ? PASSWORD_CHANGE_PATH : `${PASSWORD_CHANGE_PATH}?next=${encodeURIComponent(safe)}`
}

/**
 * Decide si una navegación autenticada debe desviarse al cambio de contraseña. Devuelve la ruta destino o `null`.
 * La propia pantalla nunca se desvía (evita el bucle); las demás, con la bandera activa, sí.
 */
export function passwordChangeRedirect(claims: PasswordClaims | null | undefined, pathname: string, next: string): string | null {
  if (!mustChangePassword(claims)) return null
  if (pathname.replace(/\/+$/, '').toLowerCase() === PASSWORD_CHANGE_PATH) return null
  return passwordChangePath(next)
}
