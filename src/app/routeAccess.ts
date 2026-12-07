import type { Access } from '../core/auth/access'

/**
 * Acceso de cada pantalla, en un solo lugar: lo usan el router (guard) y el menú (qué mostrar), para que
 * lo que se oculta en el menú sea lo mismo que bloquea la ruta.
 */
export const routeAccess: Record<'users' | 'branches' | 'roles' | 'clients', Access> = {
  clients: { permission: ['clients', 'read'] },
  users: { permission: ['users', 'read'] },
  branches: { permission: ['branches', 'read'] },
  roles: { permission: ['roles', 'read'] },
}
