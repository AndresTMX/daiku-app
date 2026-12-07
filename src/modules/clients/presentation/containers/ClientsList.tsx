import { Button, Checkbox, SearchField, Spinner, useOverlayState } from '@heroui/react'
import { useNavigate } from 'react-router'
import { useCan } from '../../../../core/auth/useCan'
import { QueryState } from '../../../../shared/components/QueryState'
import { useInfiniteScroll } from '../../../../shared/hooks/useInfiniteScroll'
import { ClientsTable } from '../components/ClientsTable'
import { useClientsList } from '../hooks/useClientsList'
import { NewClientDrawer } from '../drawers/NewClientDrawer'

/**
 * Listado con búsqueda en la BD y scroll infinito. Búsqueda y filtro viven en la URL (`?q=`, `?archivados=1`)
 * para compartirse y sobrevivir a F5; las páginas se piden con el cursor `(name, id)` al llegar al final.
 * El estado y las consultas están en `useClientsList`.
 */
export function ClientsList() {
  const navigate = useNavigate()
  const list = useClientsList()
  const canManage = useCan('clients', 'manage')
  const newModal = useOverlayState()
  const sentinelRef = useInfiniteScroll(list.loadMore, list.canLoadMore)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-4">
          <SearchField aria-label="Buscar cliente" className="w-72" value={list.text} onChange={list.setText}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Nombre, teléfono o correo" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <Checkbox isSelected={list.includeInactive} onChange={list.setIncludeInactive}>
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              Incluir archivados
            </Checkbox.Content>
          </Checkbox>
        </div>
        {canManage && <Button onPress={newModal.open}>Nuevo cliente</Button>}
      </div>

      {list.isLoading || list.error ? (
        <QueryState error={list.error} isLoading={list.isLoading} what="los clientes" onRetry={list.refetch} />
      ) : (
        <>
          {list.total !== null && (
            <p aria-live="polite" className="text-sm text-muted" data-testid="clients-count">
              {list.clients.length} de {list.total} {list.total === 1 ? 'cliente' : 'clientes'}
            </p>
          )}
          <div aria-busy={list.isFetching}>
            <ClientsTable
              clients={list.clients}
              emptyMessage={list.search ? 'Ningún cliente coincide con la búsqueda.' : 'Aún no hay clientes.'}
            />
          </div>
          {/* Centinela del scroll infinito. El botón es el respaldo para teclado y navegadores sin IntersectionObserver. */}
          <div ref={sentinelRef} className="flex min-h-10 items-center justify-center">
            {list.isFetchingNextPage && <Spinner aria-label="Cargando más clientes" size="sm" />}
            {list.canLoadMore && !list.isFetchingNextPage && (
              <Button size="sm" variant="ghost" onPress={list.loadMore}>
                Cargar más
              </Button>
            )}
          </div>
        </>
      )}

      <NewClientDrawer
        isOpen={newModal.isOpen}
        onCreated={(clientId) => void navigate(`/ventas/clientes/${clientId}`)}
        onOpenChange={newModal.setOpen}
      />
    </div>
  )
}
