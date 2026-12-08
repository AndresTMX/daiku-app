import { Button, Chip, Tabs, type Key } from '@heroui/react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { useAppDispatch } from '../../../../core/store/hooks'
import { api } from '../../../../core/store/api'
import { QueryState } from '../../../../shared/components/QueryState'
import { useProjectHistoryQuery, useProjectQuery, useProjectVisitsQuery } from '../../application/projectsAPI'
import { getProjectSections, projectPath, STAGE_LABELS } from '../../domain/project'
import { statusTone } from '../../domain/statusTone'

/** La sección de entrada tiene `path` vacío; HeroUI necesita un id no vacío. */
const tabKey = (path: string) => path || 'resumen'
const keyToPath = (key: string) => (key === 'resumen' ? '' : key)

/**
 * Layout de `/ventas/proyectos/:projectId`: carga el proyecto una sola vez, pinta la cabecera y las pestañas de procesos y deja
 * el resto a la sección activa (ruta hija, que lee el proyecto con `useOutletContext`).
 */
export function ProjectLayout({ projectId }: { projectId: string }) {
  const dispatch = useAppDispatch()
  const { data: project, error, isLoading, refetch } = useProjectQuery(projectId)
  const { data: visits } = useProjectVisitsQuery(projectId)
  const { data: history } = useProjectHistoryQuery(projectId)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  if (isLoading || error || !project) {
    return (
      <div className="flex flex-col gap-4">
        <Link className="text-sm text-muted underline-offset-2 hover:underline" to="/">← Inicio</Link>
        <QueryState error={error} isLoading={isLoading} what="el proyecto" onRetry={() => void refetch()} />
      </div>
    )
  }

  const sections = getProjectSections(project)
  const counts: Record<string, number | undefined> = { levantamientos: visits?.length, historial: history?.length }
  const current = sections.find((section) => projectPath(project.id, section.path) === pathname.replace(/\/+$/, ''))
  const selectedKey = tabKey(current?.path ?? '')

  // Desde `sm` el encabezado y las pestañas quedan fijos y solo el panel hace scroll: la altura es la del viewport menos
  // el padding de `<main>` en AppLayout (p-4 = 2rem, sm:p-6 = 3rem, lg:p-8 = 4rem). En móvil scrollea toda la página.
  return (
    <div className="flex flex-col gap-6 sm:h-[calc(100dvh-3rem)] lg:h-[calc(100dvh-4rem)]">
      <header className="flex shrink-0 flex-col gap-2">
        <Link className="text-sm text-muted underline-offset-2 hover:underline" to="/">← Inicio</Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{project.name}</h1>
            <Chip size="sm" variant="secondary">{STAGE_LABELS[project.stage]}</Chip>
            <Chip className={statusTone(project.statusCode).chip} size="sm" variant="soft">{project.statusName}</Chip>
          </div>
          {/* Invalida todo lo del proyecto: RTK solo vuelve a pedir lo que está montado. */}
          <Button size="sm" variant="secondary" onPress={() => dispatch(api.util.invalidateTags([{ type: 'Projects', id: projectId }]))}>
            Actualizar
          </Button>
        </div>
        <p className="text-sm text-muted">
          <Link className="text-accent underline-offset-2 hover:underline" to={`/ventas/clientes/${project.clientId}`}>{project.clientName}</Link>
          {' · '}
          {project.branchName}
        </p>
      </header>

      {/* La pestaña activa sale de la URL; cada pestaña es una ruta hija (`selectedKey` + navegación, sin estado local). */}
      <Tabs align="start" className="sm:flex sm:min-h-0 sm:flex-1 sm:flex-col" selectedKey={selectedKey} variant="secondary" onSelectionChange={(key: Key) => void navigate(projectPath(project.id, keyToPath(String(key))))}>
        <Tabs.ListContainer className="shrink-0 overflow-x-auto">
          {/* `min-w-0` y `w-auto`: cada pestaña mide lo que su texto; en móvil la lista se desplaza en horizontal. */}
          <Tabs.List aria-label="Secciones del proyecto" className="min-w-0">
            {sections.map((section) => (
              <Tabs.Tab key={tabKey(section.path)} className="w-auto shrink-0" id={tabKey(section.path)}>
                {section.label}
                {counts[section.path] !== undefined && <span className="ml-1.5 text-xs tabular-nums text-muted">{counts[section.path]}</span>}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel className="relative min-w-0 pt-4 sm:min-h-0 sm:flex-1 sm:overflow-y-auto" data-testid="project-section" id={selectedKey}>
          <Outlet context={project} />
        </Tabs.Panel>
      </Tabs>
    </div>
  )
}
