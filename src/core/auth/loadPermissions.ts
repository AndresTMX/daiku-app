import { store } from '../store/store'
import type { PermissionKey } from './access'
import { permissionsApi } from './permissionsApi'

/**
 * Espera los permisos de la sesión antes de renderizar (para usar en `loader`), así no hay spinner ni
 * redirección en falso en el primer render. Usa la caché de RTK Query: no repite la consulta si ya está.
 */
export async function loadPermissions(): Promise<readonly PermissionKey[]> {
  const query = store.dispatch(permissionsApi.endpoints.myPermissions.initiate())
  try {
    return await query.unwrap()
  } finally {
    query.unsubscribe()
  }
}
