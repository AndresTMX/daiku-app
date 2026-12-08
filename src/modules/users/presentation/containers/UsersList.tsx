import { SearchField } from '@heroui/react'
import { useMemo, useState } from 'react'
import { useAuth } from '../../../../core/auth/useAuth'
import { useCan } from '../../../../core/auth/useCan'
import { useAppDispatch } from '../../../../core/store/hooks'
import { QueryState } from '../../../../shared/components/QueryState'
import { resetPasswordAction } from '../../application/userAdminActions'
import { useAccountUsersQuery, useSetUserActiveMutation } from '../../application/usersAPI'
import { filterUsers, type AccountUser } from '../../domain/userAccount'
import type { Credentials } from '../../domain/userAdmin'
import { UsersTable } from '../components/UsersTable'
import { CredentialsDrawer } from '../drawers/CredentialsDrawer'
import { UserActionModal, type PendingUserAction, type UserActionKind } from '../modals/UserActionModal'

/** Carga los usuarios y filtra en local: el listado es corto, no hace falta paginar ni buscar en la BD. */
export function UsersList() {
  const dispatch = useAppDispatch()
  const { user: sessionUser } = useAuth()
  const canManage = useCan('users', 'manage')
  const { data, error, isLoading, refetch } = useAccountUsersQuery()
  const [setUserActive] = useSetUserActiveMutation()
  const [search, setSearch] = useState('')
  const [action, setAction] = useState<PendingUserAction | null>(null)
  const [actionPending, setActionPending] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  // La contraseña temporal de un restablecimiento vive solo aquí, en estado local.
  const [credentials, setCredentials] = useState<Credentials | null>(null)
  const users = useMemo(() => filterUsers(data ?? [], search), [data, search])

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} onRetry={() => void refetch()} what="los usuarios" />
  }

  const ask = (kind: UserActionKind) => (user: AccountUser) => {
    setActionError(null)
    setAction({ kind, user })
  }

  const confirm = async () => {
    if (!action) return
    setActionPending(true)
    setActionError(null)
    if (action.kind === 'reset') {
      const result = await dispatch(resetPasswordAction(action.user))
      setActionPending(false)
      if (result.ok) {
        setAction(null)
        setCredentials(result.credentials)
      } else setActionError(result.error.message)
      return
    }
    const result = await setUserActive({ userId: action.user.id, active: action.kind === 'reactivate' })
    setActionPending(false)
    if (result.error) setActionError(result.error.message ?? 'No se pudo completar la acción.')
    else setAction(null)
  }

  const searching = search.trim() !== ''
  return (
    <div className="flex flex-col gap-4">
      <SearchField aria-label="Buscar usuarios" className="max-w-sm" maxLength={100} value={search} onChange={setSearch}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Buscar por nombre o correo" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <UsersTable
        canManage={canManage}
        currentUserId={sessionUser?.id}
        emptyMessage={searching ? 'Ningún usuario coincide con la búsqueda.' : 'Aún no hay usuarios.'}
        users={users}
        onReactivate={ask('reactivate')}
        onResetPassword={ask('reset')}
        onSuspend={ask('suspend')}
      />
      {action && (
        <UserActionModal
          action={action}
          error={actionError}
          isPending={actionPending}
          onCancel={() => setAction(null)}
          onConfirm={() => void confirm()}
        />
      )}
      <CredentialsDrawer credentials={credentials} onClose={() => setCredentials(null)} />
    </div>
  )
}
