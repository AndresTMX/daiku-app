import type { RouteObject } from 'react-router'
import { routeAccess } from '../../app/routeAccess'
import { accessRoute } from '../../core/auth/accessRoute'
import { ClientDetailPage } from './presentation/pages/ClientDetailPage'
import { ClientsPage } from './presentation/pages/ClientsPage'

export const clientsRoutes: RouteObject[] = [
  accessRoute(routeAccess.clients, { path: 'ventas/clientes', element: <ClientsPage /> }),
  accessRoute(routeAccess.clients, { path: 'ventas/clientes/:clientId', element: <ClientDetailPage /> }),
]
