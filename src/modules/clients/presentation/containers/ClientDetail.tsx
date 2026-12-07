import { Button, Chip, Tabs, type Key } from '@heroui/react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useCan } from '../../../../core/auth/useCan'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { QueryState } from '../../../../shared/components/QueryState'
import { useClientQuery, useSetClientActiveMutation } from '../../application/clientsAPI'
import { CLIENT_KIND_LABELS, clientsListPath, parseClientTab } from '../../domain/client'
import { AddressesPanel } from './AddressesPanel'
import { CommentsPanel } from './CommentsPanel'
import { ContactsPanel } from './ContactsPanel'

/** Cabecera del cliente y pestañas. La pestaña activa vive en la URL (`?tab=`), no en estado local. */
export function ClientDetail({ clientId }: { clientId: string }) {
  const { data: client, error, isLoading, refetch } = useClientQuery(clientId)
  const canManage = useCan('clients', 'manage')
  const [setActive, activeState] = useSetClientActiveMutation()
  const [params, setParams] = useSearchParams()
  const tab = parseClientTab(params.get('tab'))
  const backTo = clientsListPath(useLocation().state)

  if (isLoading || error || !client) {
    return (
      <div className="flex flex-col gap-4">
        <Link className="text-sm text-muted underline-offset-2 hover:underline" to={backTo}>← Clientes</Link>
        <QueryState error={error} isLoading={isLoading} what="el cliente" onRetry={() => void refetch()} />
      </div>
    )
  }

  const onTabChange = (key: Key) => setParams({ tab: String(key) }, { replace: true })

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Link className="text-sm text-muted underline-offset-2 hover:underline" to={backTo}>← Clientes</Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{client.name}</h1>
            <Chip size="sm" variant="secondary">{CLIENT_KIND_LABELS[client.kind]}</Chip>
            {!client.active && <Chip size="sm" variant="soft">Archivado</Chip>}
          </div>
          {canManage && (
            <Button
              isPending={activeState.isLoading}
              size="sm"
              variant="secondary"
              onPress={() => void setActive({ id: client.id, active: !client.active })}
            >
              {client.active ? 'Archivar cliente' : 'Reactivar cliente'}
            </Button>
          )}
        </div>
        {activeState.error && <FormMessage message={activeState.error.message ?? 'No se pudo completar la acción.'} status="danger" />}
      </header>

      <Tabs align="start" selectedKey={tab} variant="secondary" onSelectionChange={onTabChange}>
        <Tabs.ListContainer>
          {/* `min-w-0` y `w-auto` anulan el ancho completo por defecto: cada pestaña mide lo que su texto. */}
          <Tabs.List aria-label="Secciones del cliente" className="min-w-0">
            <Tabs.Tab className="w-auto" id="contacts">Contactos<Tabs.Indicator /></Tabs.Tab>
            <Tabs.Tab className="w-auto" id="addresses">Domicilios<Tabs.Indicator /></Tabs.Tab>
            <Tabs.Tab className="w-auto" id="comments">Comentarios<Tabs.Indicator /></Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel className="pt-4" id="contacts"><ContactsPanel clientId={client.id} /></Tabs.Panel>
        <Tabs.Panel className="pt-4" id="addresses"><AddressesPanel clientId={client.id} /></Tabs.Panel>
        <Tabs.Panel className="pt-4" id="comments"><CommentsPanel clientId={client.id} /></Tabs.Panel>
      </Tabs>
    </div>
  )
}
