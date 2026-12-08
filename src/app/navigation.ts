import { isAllowed, type Access, type PermissionKey } from '../core/auth/access'
import {
  IconAdministration,
  IconBranches,
  IconClients,
  IconHome,
  IconProjects,
  IconRoles,
  IconSales,
  IconUsers,
  type IconComponent,
} from '../shared/icons'
import { routeAccess } from './routeAccess'

export interface NavChild {
  id: string
  label: string
  to: string
  icon: IconComponent
  access: Access
}

/** Un ítem es un enlace (`to`, con su `access`) o un grupo (`children`), nunca ambos. */
export interface NavItem {
  id: string
  label: string
  icon: IconComponent
  to?: string
  access?: Access
  children?: NavChild[]
}

export const navigation: NavItem[] = [
  { id: 'home', label: 'Inicio', icon: IconHome, to: '/', access: 'authenticated' },
  {
    id: 'sales',
    label: 'Ventas',
    icon: IconSales,
    children: [
      { id: 'clients', label: 'Clientes', to: '/ventas/clientes', icon: IconClients, access: routeAccess.clients },
      { id: 'projects', label: 'Proyectos', to: '/ventas/proyectos', icon: IconProjects, access: routeAccess.projects },
    ],
  },
  {
    id: 'administration',
    label: 'Administración',
    icon: IconAdministration,
    children: [
      { id: 'users', label: 'Usuarios', to: '/administracion/usuarios', icon: IconUsers, access: routeAccess.users },
      { id: 'branches', label: 'Sucursales', to: '/administracion/sucursales', icon: IconBranches, access: routeAccess.branches },
      { id: 'roles', label: 'Roles', to: '/administracion/roles', icon: IconRoles, access: routeAccess.roles },
    ],
  },
]

/** Deja solo lo que los permisos permiten; un grupo sin hijos visibles desaparece entero. */
export function filterNavigation(items: NavItem[], granted: readonly PermissionKey[]): NavItem[] {
  const visible: NavItem[] = []
  for (const item of items) {
    if (item.children) {
      const children = item.children.filter((child) => isAllowed(child.access, granted))
      if (children.length > 0) visible.push({ ...item, children })
    } else if (!item.access || isAllowed(item.access, granted)) {
      visible.push(item)
    }
  }
  return visible
}

export function isRouteActive(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
}
