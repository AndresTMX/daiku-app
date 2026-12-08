import type { Access } from '../core/auth/access'

/**
 * Acceso de cada pantalla, en un solo lugar: lo usan el router (guard) y el menú (qué mostrar), para que
 * lo que se oculta en el menú sea lo mismo que bloquea la ruta.
 */
export const routeAccess: Record<'users' | 'branches' | 'roles' | 'clients' | 'projects' | 'prospectCreate', Access> = {
  clients: { permission: ['clients', 'read'] },
  projects: { permission: ['projects', 'read'] },
  // Crear un prospecto exige projects:manage; si además crea cliente, contacto o domicilio, la BD pide clients:manage.
  prospectCreate: { permission: ['projects', 'manage'] },
  users: { permission: ['users', 'read'] },
  branches: { permission: ['branches', 'read'] },
  roles: { permission: ['roles', 'read'] },
}
