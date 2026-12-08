import { Button, Chip, Table } from '@heroui/react'
import { memo } from 'react'
import { PersonAvatar } from '../../../../shared/components/PersonAvatar'
import {
  PASSWORD_CHANGE_PENDING_LABEL,
  USER_STATUS_LABELS,
  availableActions,
  type AccountUser,
  type UserStatus,
} from '../../domain/userAccount'

const STATUS_COLORS: Record<UserStatus, 'success' | 'danger' | 'warning'> = {
  active: 'success',
  suspended: 'danger',
  pending: 'warning',
}

const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

interface UsersTableProps {
  users: AccountUser[]
  emptyMessage: string
  /** Con `users:manage` se muestra la columna de acciones. */
  canManage?: boolean
  /** Cuenta de la sesión: sobre ella no se ofrecen acciones. */
  currentUserId?: string | null
  onResetPassword?: (user: AccountUser) => void
  onSuspend?: (user: AccountUser) => void
  onReactivate?: (user: AccountUser) => void
}

export const UsersTable = memo(function UsersTable({
  users,
  emptyMessage,
  canManage = false,
  currentUserId,
  onResetPassword,
  onSuspend,
  onReactivate,
}: UsersTableProps) {
  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="Usuarios" className={canManage ? 'min-w-[1100px]' : 'min-w-[900px]'}>
          <Table.Header>
            <Table.Column isRowHeader>Nombre</Table.Column>
            <Table.Column>Correo</Table.Column>
            <Table.Column>Roles</Table.Column>
            <Table.Column>Sucursales</Table.Column>
            <Table.Column>Estado</Table.Column>
            <Table.Column>Último acceso</Table.Column>
            {canManage ? <Table.Column>Acciones</Table.Column> : null}
          </Table.Header>
          <Table.Body renderEmptyState={() => <p className="p-6 text-center text-muted">{emptyMessage}</p>}>
            {users.map((user) => {
              const actions = availableActions(user, currentUserId)
              return (
                <Table.Row key={user.id} id={user.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <PersonAvatar name={user.name} size="sm" />
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{user.email}</Table.Cell>
                  <Table.Cell>
                    <ChipList emptyLabel="—" items={user.roles.map((role) => ({ key: role, label: role }))} />
                  </Table.Cell>
                  <Table.Cell>
                    <ChipList emptyLabel="—" items={user.branches.map((branch) => ({ key: branch.id, label: branch.name }))} />
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-wrap gap-1">
                      <Chip color={STATUS_COLORS[user.status]} size="sm" variant="soft">
                        {USER_STATUS_LABELS[user.status]}
                      </Chip>
                      {user.passwordChangePending && user.status !== 'suspended' && (
                        <Chip color="warning" size="sm" variant="soft">
                          {PASSWORD_CHANGE_PENDING_LABEL}
                        </Chip>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>{user.lastSignInAt ? dateFormat.format(new Date(user.lastSignInAt)) : 'Nunca'}</Table.Cell>
                  {canManage ? (
                    <Table.Cell>
                      <div className="flex flex-wrap gap-1">
                        {actions.resetPassword && (
                          <Button size="sm" variant="secondary" onPress={() => onResetPassword?.(user)}>
                            Restablecer contraseña
                          </Button>
                        )}
                        {actions.suspend && (
                          <Button size="sm" variant="danger-soft" onPress={() => onSuspend?.(user)}>
                            Suspender
                          </Button>
                        )}
                        {actions.reactivate && (
                          <Button size="sm" variant="secondary" onPress={() => onReactivate?.(user)}>
                            Reactivar
                          </Button>
                        )}
                      </div>
                    </Table.Cell>
                  ) : null}
                </Table.Row>
              )
            })}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  )
})

function ChipList({ items, emptyLabel }: { items: { key: string; label: string }[]; emptyLabel: string }) {
  if (items.length === 0) return <>{emptyLabel}</>
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <Chip key={item.key} size="sm" variant="soft">
          {item.label}
        </Chip>
      ))}
    </div>
  )
}
