import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useUrlSearchText } from '../../../../shared/hooks/useUrlSearchText'
import { useProjectsInfiniteQuery } from '../../application/projectsAPI'
import { isProjectStage, type ProjectStage } from '../../domain/project'
import type { ProjectsOrder } from '../../domain/projectList'

interface Options {
  /** Valor de «Solo sin movimiento» cuando la URL no dice nada (el tablero lo abre activado). */
  defaultStaleOnly?: boolean
}

/**
 * Estado del listado: búsqueda (`?q=`, con debounce), etapa (`?etapa=`) y «Solo sin movimiento» (`?sinMovimiento=1|0`, orden (`?orden=visita`);
 * solo se escribe en la URL si difiere del valor por defecto), páginas ya aplanadas, total y paginación. El input no
 * se controla con la URL (perdería teclas): ver `useUrlSearchText`.
 */
export function useProjectsList({ defaultStaleOnly = false }: Options = {}) {
  const [params, setParams] = useSearchParams()
  const { text, setText, debounced: search } = useUrlSearchText('q')
  const stageParam = params.get('etapa')
  const stage: ProjectStage | null = stageParam && isProjectStage(stageParam) ? stageParam : null
  const staleParam = params.get('sinMovimiento')
  const staleOnly = staleParam === null ? defaultStaleOnly : staleParam === '1'
  const order: ProjectsOrder = params.get('orden') === 'visita' ? 'next_visit' : 'changed'

  const query = useProjectsInfiniteQuery({ search, stage, staleOnly, order })
  const { data, hasNextPage, isFetching, fetchNextPage } = query

  // Referencia estable: así la tabla (memoizada) no se vuelve a pintar con cada tecla del buscador.
  const projects = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data])

  const update = (change: (next: URLSearchParams) => void) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        change(next)
        return next
      },
      { replace: true },
    )

  const setStage = (value: ProjectStage | null) =>
    update((next) => {
      if (value) next.set('etapa', value)
      else next.delete('etapa')
    })

  const setStaleOnly = (selected: boolean) =>
    update((next) => {
      if (selected === defaultStaleOnly) next.delete('sinMovimiento')
      else next.set('sinMovimiento', selected ? '1' : '0')
    })

  const setOrder = (value: ProjectsOrder) =>
    update((next) => {
      if (value === 'next_visit') next.set('orden', 'visita')
      else next.delete('orden')
    })

  return {
    text,
    setText,
    search,
    stage,
    setStage,
    staleOnly,
    setStaleOnly,
    order,
    setOrder,
    hasFilters: Boolean(search) || stage !== null || staleOnly,
    projects,
    total: data?.pages[0]?.total ?? null,
    error: query.error,
    isLoading: query.isLoading,
    isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    canLoadMore: Boolean(hasNextPage) && !isFetching,
    loadMore: () => void fetchNextPage(),
    refetch: () => void query.refetch(),
  }
}
