import type { RouteObject } from 'react-router'
import { accessRoute } from '../../core/auth/accessRoute'
import { routeAccess } from '../../app/routeAccess'
import { BranchesPage } from './presentation/pages/BranchesPage'

export const branchesRoutes: RouteObject[] = [
  accessRoute(routeAccess.branches, { path: 'administracion/sucursales', element: <BranchesPage /> }),
]
