import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useUrlSearchText } from '../../../../shared/hooks/useUrlSearchText'
import { useClientsInfiniteQuery } from '../../application/clientsAPI'

/**
 * Estado del listado: búsqueda (con debounce, en la URL), filtro de archivados, páginas ya aplanadas, total y
 * paginación. El input no se controla con la URL (perdería teclas): ver `useUrlSearchText`.
 */
export function useClientsList() {
  const [params, setParams] = useSearchParams()
  const { text, setText, debounced: search } = useUrlSearchText('q')
  const includeInactive = params.get('archivados') === '1'
  const query = useClientsInfiniteQuery({ search, includeInactive })
  const { data, hasNextPage, isFetching, fetchNextPage } = query

  // Referencia estable: así la tabla (memoizada) no se vuelve a pintar con cada tecla del buscador.
  const clients = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data])

  const setIncludeInactive = (selected: boolean) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (selected) next.set('archivados', '1')
        else next.delete('archivados')
        return next
      },
      { replace: true },
    )

  return {
    text,
    setText,
    search,
    includeInactive,
    setIncludeInactive,
    clients,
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
