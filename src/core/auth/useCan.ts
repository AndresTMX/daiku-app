import { isAllowed } from './access'
import type { Action, Module } from './permissions'
import { useMyPermissionsQuery } from './permissionsApi'

/**
 * ¿La sesión tiene este permiso? Solo decide qué mostrar (botones, acciones); la barrera real es la BD.
 * Mientras los permisos cargan, responde `false` (fail-closed).
 */
export function useCan(module: Module, action: Action): boolean {
  const { data } = useMyPermissionsQuery()
  return data ? isAllowed({ permission: [module, action] }, data) : false
}
