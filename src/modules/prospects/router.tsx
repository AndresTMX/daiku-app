import type { RouteObject } from 'react-router'
import { routeAccess } from '../../app/routeAccess'
import { accessRoute } from '../../core/auth/accessRoute'
import { NEW_PROSPECT_PATH } from './domain/paths'
import { NewProspectPage } from './presentation/pages/NewProspectPage'

export const prospectsRoutes: RouteObject[] = [
  // Las rutas del router van sin la barra inicial; la constante la lleva para usarla en enlaces.
  accessRoute(routeAccess.prospectCreate, { path: NEW_PROSPECT_PATH.slice(1), element: <NewProspectPage /> }),
]
