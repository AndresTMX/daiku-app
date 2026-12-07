import { Button, Chip, Table } from '@heroui/react'
import type { Branch } from '../../domain/branch'

interface BranchesTableProps {
  branches: Branch[]
  /** Si es `undefined`, la tabla es de solo lectura (sin permiso `branches:manage`). */
  onEdit?: (branch: Branch) => void
}

export function BranchesTable({ branches, onEdit }: BranchesTableProps) {
  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="Sucursales" className="min-w-[640px]">
          <Table.Header>
            <Table.Column isRowHeader>Nombre</Table.Column>
            <Table.Column>Código</Table.Column>
            <Table.Column>Dirección</Table.Column>
            <Table.Column>Zona horaria</Table.Column>
            <Table.Column>Estado</Table.Column>
            {onEdit ? <Table.Column>Acciones</Table.Column> : null}
          </Table.Header>
          <Table.Body renderEmptyState={() => <p className="p-6 text-center text-muted">No hay sucursales.</p>}>
            {branches.map((branch) => (
              <Table.Row key={branch.id} id={branch.id}>
                <Table.Cell>{branch.name}</Table.Cell>
                <Table.Cell>{branch.code}</Table.Cell>
                <Table.Cell>{branch.address ?? '—'}</Table.Cell>
                <Table.Cell>{branch.timezone}</Table.Cell>
                <Table.Cell>
                  <Chip color={branch.active ? 'success' : 'default'} size="sm" variant="soft">
                    {branch.active ? 'Activa' : 'Inactiva'}
                  </Chip>
                </Table.Cell>
                {onEdit ? (
                  <Table.Cell>
                    <Button size="sm" variant="secondary" onPress={() => onEdit(branch)}>
                      Editar
                    </Button>
                  </Table.Cell>
                ) : null}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  )
}
