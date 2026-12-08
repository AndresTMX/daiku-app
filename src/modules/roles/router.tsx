import type { RouteObject } from 'react-router'
import { accessRoute } from '../../core/auth/accessRoute'
import { routeAccess } from '../../app/routeAccess'
import { RolesPage } from './presentation/pages/RolesPage'

export const rolesRoutes: RouteObject[] = [accessRoute(routeAccess.roles, { path: 'administracion/roles', element: <RolesPage /> })]
