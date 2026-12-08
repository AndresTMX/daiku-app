import type { RouteObject } from 'react-router'
import { routeAccess } from '../../app/routeAccess'
import { accessRoute } from '../../core/auth/accessRoute'
import { ProjectEventsPreview } from './presentation/containers/ProjectEventsPreview'
import { ProjectFilesPreview } from './presentation/containers/ProjectFilesPreview'
import { ProjectHistory } from './presentation/containers/ProjectHistory'
import { ProjectQuotePreview } from './presentation/containers/ProjectQuotePreview'
import { ProjectSummary } from './presentation/containers/ProjectSummary'
import { ProjectVisits } from './presentation/containers/ProjectVisits'
import { ProjectPage } from './presentation/pages/ProjectPage'
import { ProjectsPage } from './presentation/pages/ProjectsPage'

// Un path de sección no puede empezar con el id de otra (cada pestaña se resuelve por ruta exacta).
// Las secciones heredan el acceso de la ruta padre; el RLS de la BD es la defensa real.
export const projectsRoutes: RouteObject[] = [
  accessRoute(routeAccess.projects, { path: 'ventas/proyectos', element: <ProjectsPage /> }),
  accessRoute(routeAccess.projects, {
    path: 'ventas/proyectos/:projectId',
    element: <ProjectPage />,
    children: [
      accessRoute(routeAccess.projects, { index: true, element: <ProjectSummary /> }),
      accessRoute(routeAccess.projects, { path: 'levantamientos', element: <ProjectVisits /> }),
      accessRoute(routeAccess.projects, { path: 'eventos', element: <ProjectEventsPreview /> }),
      accessRoute(routeAccess.projects, { path: 'cotizacion', element: <ProjectQuotePreview /> }),
      accessRoute(routeAccess.projects, { path: 'archivos', element: <ProjectFilesPreview /> }),
      accessRoute(routeAccess.projects, { path: 'historial', element: <ProjectHistory /> }),
    ],
  }),
]
