import { ACTIONS, MODULES, type Action, type Module } from '../../../core/auth/permissions'

export interface RoleOverview {
  name: string
  description: string | null
  userCount: number
  /** Excepción del sistema (`admin`): puede todo aunque no tenga concesiones en `role_permissions`. */
  fullAccess: boolean
  /** Concesiones como `módulo:acción`. */
  grants: readonly string[]
}

/** Fila de `list_roles_overview` tal como la devuelve la BD (`permissions` es jsonb). */
export interface RoleOverviewRow {
  name: string
  description: string | null
  user_count: number | string
  full_access: boolean
  permissions: unknown
}

export const MODULE_LABELS: Record<Module, string> = {
  branches: 'Sucursales',
  clients: 'Clientes',
  projects: 'Proyectos',
  roles: 'Roles',
  users: 'Usuarios',
}

export const ACTION_LABELS: Record<Action, string> = {
  read: 'Ver',
  manage: 'Gestionar',
}

export const grantKey = (module: string, action: string) => `${module}:${action}`

const isModule = (value: unknown): value is Module => typeof value === 'string' && (MODULES as readonly string[]).includes(value)
const isAction = (value: unknown): value is Action => typeof value === 'string' && (ACTIONS as readonly string[]).includes(value)

/** Ignora concesiones de módulos o acciones que este frontend no conoce (catálogo más nuevo que la app). */
export function toRoleOverview(row: RoleOverviewRow): RoleOverview {
  const grants = new Set<string>() // solo para quitar duplicados: al store va un arreglo (un Set no es serializable)
  if (Array.isArray(row.permissions)) {
    for (const item of row.permissions) {
      if (item && typeof item === 'object') {
        const { module, action } = item as Record<string, unknown>
        if (isModule(module) && isAction(action)) grants.add(grantKey(module, action))
      }
    }
  }
  return { name: row.name, description: row.description, userCount: Number(row.user_count), fullAccess: row.full_access, grants: [...grants] }
}

export const hasGrant = (role: RoleOverview, module: string, action: string) => role.grants.includes(grantKey(module, action))
