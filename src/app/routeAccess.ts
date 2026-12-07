import type { Access } from '../core/auth/access'

/**
 * Acceso de cada pantalla, en un solo lugar: lo usan el router (guard) y el menú (qué mostrar), para que
 * lo que se oculta en el menú sea lo mismo que bloquea la ruta.
 */
export const routeAccess: Record<'users' | 'branches' | 'roles' | 'clients' | 'prospectCreate', Access> = {
  clients: { permission: ['clients', 'read'] },
  // Provisional: aún no existe un permiso de prospectos; dar de alta uno crea también al cliente (clients:manage).
  prospectCreate: { permission: ['clients', 'manage'] },
  users: { permission: ['users', 'read'] },
  branches: { permission: ['branches', 'read'] },
  roles: { permission: ['roles', 'read'] },
}
