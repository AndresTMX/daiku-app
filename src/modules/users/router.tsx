import type { RouteObject } from 'react-router'
import { accessRoute } from '../../core/auth/accessRoute'
import { routeAccess } from '../../app/routeAccess'
import { UsersPage } from './presentation/pages/UsersPage'

export const usersRoutes: RouteObject[] = [
  accessRoute(routeAccess.users, { path: 'administracion/usuarios', element: <UsersPage /> }),
]
