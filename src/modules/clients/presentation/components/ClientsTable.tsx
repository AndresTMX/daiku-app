import { Chip, Table } from '@heroui/react'
import { memo } from 'react'
import { Link, useLocation } from 'react-router'
import { CLIENT_KIND_LABELS, CLIENTS_PATH, type Client } from '../../domain/client'

interface ClientsTableProps {
  clients: Client[]
  emptyMessage: string
}

/** Memoizada: el listado puede tener cientos de filas y no debe repintarse con cada tecla del buscador. */
export const ClientsTable = memo(function ClientsTable({ clients, emptyMessage }: ClientsTableProps) {
  // El enlace lleva la búsqueda actual para que el detalle pueda volver al listado filtrado.
  const { search } = useLocation()
  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="Clientes" className="min-w-[520px]">
          <Table.Header>
            <Table.Column isRowHeader>Nombre</Table.Column>
            <Table.Column>Tipo</Table.Column>
            <Table.Column>Estado</Table.Column>
          </Table.Header>
          <Table.Body renderEmptyState={() => <p className="p-6 text-center text-muted">{emptyMessage}</p>}>
            {clients.map((client) => (
              <Table.Row key={client.id} id={client.id}>
                <Table.Cell>
                  <Link className="font-medium text-accent underline-offset-2 hover:underline" state={{ list: search }} to={`${CLIENTS_PATH}/${client.id}`}>
                    {client.name}
                  </Link>
                </Table.Cell>
                <Table.Cell>{CLIENT_KIND_LABELS[client.kind]}</Table.Cell>
                <Table.Cell>
                  <Chip color={client.active ? 'success' : 'default'} size="sm" variant="soft">
                    {client.active ? 'Activo' : 'Archivado'}
                  </Chip>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  )
})
