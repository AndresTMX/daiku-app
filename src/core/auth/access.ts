import type { Action, Module } from './permissions'

/** Acceso que cada ruta declara en `handle`. Sin declararlo, la ruta no compila (fail-closed). */
export type Access =
  | 'public'
  | 'authenticated'
  | { permission: [module: Module, action: Action] }
  | { anyOf: [Module, Action][] }

export interface RouteHandle {
  access: Access
}

/** Forma en que `my_permissions()` se guarda en la caché: `module:action`. */
export type PermissionKey = `${Module}:${Action}`

export const permissionKey = (module: Module, action: Action): PermissionKey => `${module}:${action}`

/**
 * Decide si un acceso se cumple con los permisos concedidos. Es solo experiencia de uso: la barrera real
 * es la BD (`check_permission`). Que la sesión exista se comprueba aparte (`requireAccess`).
 */
export function isAllowed(access: Access, granted: readonly PermissionKey[]): boolean {
  if (access === 'public' || access === 'authenticated') return true
  if ('permission' in access) return granted.includes(permissionKey(...access.permission))
  return access.anyOf.some(([module, action]) => granted.includes(permissionKey(module, action)))
}
