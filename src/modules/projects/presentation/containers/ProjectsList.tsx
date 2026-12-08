import { Button, Dropdown, Label, ListBox, SearchField, Select, Spinner, type Key } from '@heroui/react'
import { useMemo, useState } from 'react'
import { QueryState } from '../../../../shared/components/QueryState'
import { IconFilter, IconSort } from '../../../../shared/icons'
import { useInfiniteScroll } from '../../../../shared/hooks/useInfiniteScroll'
import { useUserDirectoryQuery } from '../../../users'
import { isProjectStage, PROJECT_STAGES, STAGE_LABELS } from '../../domain/project'
import { ProjectsTable } from '../components/ProjectsTable'
import { useProjectsList } from '../hooks/useProjectsList'

interface ProjectsListProps {
  /** Modo tarjeta: sin columnas conceptuales ni filtro de etapa, y alto máximo con scroll interno. */
  compact?: boolean
  /** «Solo sin movimiento» activado cuando la URL no dice otra cosa. */
  defaultStaleOnly?: boolean
}

const ALL = 'all'
const STALE = 'stale'

/**
 * Listado con búsqueda en la BD y scroll infinito. Búsqueda y filtros viven en la URL (`?q=`, `?etapa=`,
 * `?sinMovimiento=`); las páginas se piden con el cursor `(status_changed_at, id)`. El estado está en `useProjectsList`.
 */
export function ProjectsList({ compact = false, defaultStaleOnly = false }: ProjectsListProps) {
  const list = useProjectsList({ defaultStaleOnly })
  const { data: directory } = useUserDirectoryQuery()
  const responsibleNames = useMemo(() => Object.fromEntries((directory ?? []).map((user) => [user.id, user.name])), [directory])

  // En la tarjeta con alto fijo el centinela se observa respecto a su contenedor con scroll, no al viewport.
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null)
  const sentinelRef = useInfiniteScroll(list.loadMore, list.canLoadMore, compact ? scrollRoot : null)

  const emptyMessage = list.hasFilters ? 'Ningún proyecto coincide con la búsqueda o los filtros.' : 'Aún no hay proyectos.'

  const footer = (
    // Centinela del scroll infinito. El botón es el respaldo para teclado y navegadores sin IntersectionObserver.
    <div ref={sentinelRef} className="flex min-h-10 items-center justify-center">
      {list.isFetchingNextPage && <Spinner aria-label="Cargando más proyectos" size="sm" />}
      {list.canLoadMore && !list.isFetchingNextPage && (
        <Button size="sm" variant="ghost" onPress={list.loadMore}>
          Cargar más
        </Button>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-4">
          <SearchField aria-label="Buscar proyecto" className={compact ? 'w-60' : 'w-72'} value={list.text} onChange={list.setText}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Proyecto o cliente" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          {!compact && (
            <Select
              aria-label="Etapa"
              className="w-48"
              value={list.stage ?? ALL}
              onChange={(key: Key | null) => list.setStage(key !== null && isProjectStage(String(key)) ? (String(key) as (typeof PROJECT_STAGES)[number]) : null)}
            >
              <Label className="sr-only">Etapa</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id={ALL} textValue="Todas las etapas">
                    Todas las etapas
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  {PROJECT_STAGES.map((stage) => (
                    <ListBox.Item key={stage} id={stage} textValue={STAGE_LABELS[stage]}>
                      {STAGE_LABELS[stage]}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          )}
          <Dropdown>
            <Button isIconOnly aria-label={list.staleOnly ? 'Filtros (activo: solo sin movimiento)' : 'Filtros'} variant={list.staleOnly ? 'secondary' : 'ghost'}>
              <IconFilter className="size-5" />
            </Button>
            <Dropdown.Popover placement="bottom start">
              <Dropdown.Menu
                aria-label="Filtros de movimiento"
                selectionMode="multiple"
                selectedKeys={new Set([list.staleOnly ? STALE : ALL])}
                onSelectionChange={(keys) => {
                  // «Todos» y «Solo sin movimiento» se excluyen: el último que se marca gana; vaciar la selección equivale a «Todos».
                  const next = keys === 'all' ? new Set<Key>([ALL]) : keys
                  list.setStaleOnly(list.staleOnly ? false : next.has(STALE))
                }}
              >
                <Dropdown.Item id={ALL} textValue="Todos">
                  <Dropdown.ItemIndicator />
                  <Label>Todos</Label>
                </Dropdown.Item>
                <Dropdown.Item id={STALE} textValue="Solo sin movimiento">
                  <Dropdown.ItemIndicator />
                  <Label>Solo sin movimiento</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
          <Dropdown>
            <Button isIconOnly aria-label={list.order === 'next_visit' ? 'Orden (activo: próxima visita)' : 'Orden'} variant={list.order === 'next_visit' ? 'secondary' : 'ghost'}>
              <IconSort className="size-5" />
            </Button>
            <Dropdown.Popover placement="bottom start">
              <Dropdown.Menu
                aria-label="Orden del listado"
                selectionMode="single"
                selectedKeys={new Set([list.order])}
                disallowEmptySelection
                onSelectionChange={(keys) => {
                  if (keys !== 'all' && keys.has('next_visit')) list.setOrder('next_visit')
                  else list.setOrder('changed')
                }}
              >
                <Dropdown.Item id="changed" textValue="Último movimiento">
                  <Dropdown.ItemIndicator />
                  <Label>Último movimiento</Label>
                </Dropdown.Item>
                <Dropdown.Item id="next_visit" textValue="Próxima visita">
                  <Dropdown.ItemIndicator />
                  <Label>Próxima visita</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </div>
      </div>

      {list.isLoading || list.error ? (
        <QueryState error={list.error} isLoading={list.isLoading} what="los proyectos" onRetry={list.refetch} />
      ) : (
        <>
          {list.total !== null && (
            <p aria-live="polite" className="text-sm text-muted" data-testid="projects-count">
              {list.projects.length} de {list.total} {list.total === 1 ? 'proyecto' : 'proyectos'}
            </p>
          )}
          <div aria-busy={list.isFetching}>
            {compact ? (
              <div ref={setScrollRoot} className="max-h-96 overflow-y-auto">
                <ProjectsTable emptyMessage={emptyMessage} projects={list.projects} responsibleNames={responsibleNames} showPreviewColumns={false} />
                {footer}
              </div>
            ) : (
              <>
                <ProjectsTable emptyMessage={emptyMessage} projects={list.projects} responsibleNames={responsibleNames} showPreviewColumns />
                {footer}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
