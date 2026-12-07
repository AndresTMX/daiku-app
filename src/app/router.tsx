import { createBrowserRouter } from 'react-router'
import { accessRoute } from '../core/auth/accessRoute'
import type { Access } from '../core/auth/access'
import { loadPermissions } from '../core/auth/loadPermissions'
import { authRoutes } from '../modules/auth'
import { branchesRoutes } from '../modules/branches'
import { clientsRoutes } from '../modules/clients'
import { DashboardPage } from '../modules/dashboard'
import { prospectsRoutes } from '../modules/prospects'
import { AuthRoot } from './AuthRoot'
import { AppLayout } from './layouts/AppLayout'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { RouteError } from './pages/RouteError'
import { routeAccess } from './routeAccess'

// Toda ruta se declara con `accessRoute(access, …)`: el acceso es obligatorio y se aplica como guard.
const page = (path: string, title: string, access: Access) =>
  accessRoute(access, { path, element: <PlaceholderPage title={title} /> })

export const router = createBrowserRouter([
  {
    element: <AuthRoot />,
    errorElement: <RouteError fullScreen />,
    children: [
      ...authRoutes,
      // App autenticada. El layout espera los permisos antes de pintar el menú. Un error de una pantalla
      // (403, 404, fallo de render) se muestra dentro del layout, no en lugar de él.
      accessRoute('authenticated', {
        path: '/',
        element: <AppLayout />,
        loader: async () => {
          await loadPermissions()
          return null
        },
        children: [
          {
            errorElement: <RouteError />,
            children: [
              accessRoute('authenticated', { index: true, element: <DashboardPage /> }),
              page('administracion/usuarios', 'Usuarios', routeAccess.users),
              ...branchesRoutes,
              ...clientsRoutes,
              ...prospectsRoutes,
              page('administracion/roles', 'Roles', routeAccess.roles),
              // Respaldo universal: nunca lleva un guard más estricto que 'authenticated', para evitar bucles.
              page('*', 'Página no encontrada', 'authenticated'),
            ],
          },
        ],
      }),
    ],
  },
])
