import { Button, Chip, Focusable, Table, Tooltip } from '@heroui/react'
import { memo, type ComponentProps, type ReactElement } from 'react'
import { Link } from 'react-router'
import { CLIENTS_PATH } from '../../../clients'
import { PersonAvatar } from '../../../../shared/components/PersonAvatar'
import { IconMapPin } from '../../../../shared/icons'
import { daysSince, formatDateTime, projectPath } from '../../domain/project'
import { statusTone } from '../../domain/statusTone'
import { daysAgoLabel, formatMoney, mapsSearchUrl, previewFigures, type ProjectListItem } from '../../domain/projectList'

interface ProjectsTableProps {
  projects: ProjectListItem[]
  /** Nombre de cada responsable por id (directorio de usuarios). */
  responsibleNames: Record<string, string>
  /** Muestra las columnas conceptuales «Vista previa» (valores de ejemplo). */
  showPreviewColumns: boolean
  emptyMessage: string
}

const localTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

type FocusableChild = ComponentProps<typeof Focusable>['children']

/** Una línea truncada con «…»; el tooltip (hover y foco) muestra el texto completo sin alterar al hijo (enlace o texto). */
function TruncatedTip({ text, children }: { text: string; children: ReactElement }) {
  return (
    <Tooltip delay={300}>
      <Focusable>{children as FocusableChild}</Focusable>
      <Tooltip.Content className="max-w-sm break-words">
        <p>{text}</p>
      </Tooltip.Content>
    </Tooltip>
  )
}

/** Pin de ubicación: tooltip con el domicilio y enlace a Google Maps; atenuado si la fila no tiene domicilio. */
function LocationPin({ address, projectName }: { address: string | null; projectName: string }) {
  const url = mapsSearchUrl(address)
  if (!url || !address) {
    return (
      <Button isIconOnly isDisabled aria-label={`${projectName}: sin domicilio registrado`} size="sm" variant="ghost">
        <IconMapPin className="size-4" />
      </Button>
    )
  }
  return (
    <Tooltip delay={200}>
      <Focusable>
        <a
          aria-label={`Abrir en Google Maps el domicilio de ${projectName}`}
          className="inline-flex size-8 items-center justify-center rounded-lg text-accent outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus"
          href={url}
          rel="noopener noreferrer"
          target="_blank"
        >
          <IconMapPin className="size-4" />
        </a>
      </Focusable>
      <Tooltip.Content className="max-w-sm break-words">
        <p>{address}</p>
      </Tooltip.Content>
    </Tooltip>
  )
}

function PreviewHeader({ children }: { children: string }) {
  return (
    <span className="flex flex-col">
      {children}
      <span className="text-[0.65rem] font-normal normal-case text-muted">Vista previa</span>
    </span>
  )
}

/** Memoizada: el listado puede tener cientos de filas y no debe repintarse con cada tecla del buscador. */
export const ProjectsTable = memo(function ProjectsTable({ projects, responsibleNames, showPreviewColumns, emptyMessage }: ProjectsTableProps) {
  const timezone = localTimezone()
  return (
    <div className="flex flex-col gap-2">
      {showPreviewColumns && (
        <p className="text-xs text-muted">Las columnas «Vista previa» son conceptuales: sus valores son de ejemplo y no son datos reales.</p>
      )}
      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label="Proyectos" className={showPreviewColumns ? 'min-w-[1100px]' : 'min-w-[900px]'}>
            <Table.Header>
              <Table.Column isRowHeader>Proyecto</Table.Column>
              <Table.Column>Cliente</Table.Column>
              <Table.Column className="min-w-36">Estatus</Table.Column>
              <Table.Column className="min-w-36">Próxima visita</Table.Column>
              <Table.Column className="min-w-[9.25rem]">Último movimiento</Table.Column>
              <Table.Column>Ubicación</Table.Column>
              <Table.Column>Sucursal</Table.Column>
              <Table.Column>Responsable</Table.Column>
              {showPreviewColumns && <Table.Column><PreviewHeader>Monto cotizado</PreviewHeader></Table.Column>}
              {showPreviewColumns && <Table.Column><PreviewHeader>Anticipo</PreviewHeader></Table.Column>}
              {showPreviewColumns && <Table.Column><PreviewHeader>Avance</PreviewHeader></Table.Column>}
            </Table.Header>
            <Table.Body renderEmptyState={() => <p className="p-6 text-center text-muted">{emptyMessage}</p>}>
              {projects.map((project) => {
                const responsible = project.responsibleId ? responsibleNames[project.responsibleId] : undefined
                const figures = showPreviewColumns ? previewFigures(project.id) : null
                return (
                  <Table.Row key={project.id} id={project.id}>
                    <Table.Cell>
                      <TruncatedTip text={project.name}>
                        <Link className="block max-w-[9.6rem] truncate font-medium text-accent underline-offset-2 hover:underline" to={projectPath(project.id)}>
                          {project.name}
                        </Link>
                      </TruncatedTip>
                    </Table.Cell>
                    <Table.Cell>
                      <TruncatedTip text={project.clientName}>
                        <Link className="block max-w-[7.2rem] truncate text-accent underline-offset-2 hover:underline" to={`${CLIENTS_PATH}/${project.clientId}`}>
                          {project.clientName}
                        </Link>
                      </TruncatedTip>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <Chip className={`whitespace-nowrap ${statusTone(project.statusCode).chip}`} size="sm" variant="soft">{project.statusName}</Chip>
                      </span>
                    </Table.Cell>
                    <Table.Cell>{project.nextVisitAt ? formatDateTime(project.nextVisitAt, timezone) : '—'}</Table.Cell>
                    <Table.Cell>
                      <span className="flex flex-wrap items-center gap-1.5">
                        {daysAgoLabel(daysSince(project.statusChangedAt))}
                        {project.stale && (
                          <Chip color="warning" size="sm" variant="soft">
                            Sin movimiento
                          </Chip>
                        )}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <LocationPin address={project.addressSummary} projectName={project.name} />
                    </Table.Cell>
                    <Table.Cell>
                      <TruncatedTip text={project.branchName}>
                        <span className="block max-w-[7.2rem] truncate">{project.branchName}</span>
                      </TruncatedTip>
                    </Table.Cell>
                    <Table.Cell>
                      {responsible ? (
                        <span className="flex items-center gap-2">
                          <PersonAvatar name={responsible} size="sm" />
                          <TruncatedTip text={responsible}>
                            <span className="block max-w-28 truncate">{responsible}</span>
                          </TruncatedTip>
                        </span>
                      ) : (
                        '—'
                      )}
                    </Table.Cell>
                    {figures && <Table.Cell><span className="italic text-muted opacity-70">{formatMoney(figures.quoted)}</span></Table.Cell>}
                    {figures && <Table.Cell><span className="italic text-muted opacity-70">{formatMoney(figures.advance)}</span></Table.Cell>}
                    {figures && <Table.Cell><span className="italic text-muted opacity-70">{figures.progress}%</span></Table.Cell>}
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </div>
  )
})
