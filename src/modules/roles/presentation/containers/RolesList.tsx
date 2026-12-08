import { Button, Card, Chip } from '@heroui/react'
import { QueryState } from '../../../../shared/components/QueryState'
import { ACTIONS, MODULES } from '../../../../core/auth/permissions'
import { useRolesOverviewQuery } from '../../application/rolesAPI'
import { ACTION_LABELS, hasGrant, MODULE_LABELS, type RoleOverview } from '../../domain/role'

function PermissionMatrix({ role }: { role: RoleOverview }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[320px] text-sm">
        <caption className="sr-only">Permisos del rol {role.name}</caption>
        <thead>
          <tr className="text-left text-muted">
            <th className="py-2 pe-4 font-medium" scope="col">Módulo</th>
            {ACTIONS.map((action) => (
              <th key={action} className="px-4 py-2 text-center font-medium" scope="col">{ACTION_LABELS[action]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MODULES.map((module) => (
            <tr key={module} className="border-t border-separator">
              <th className="py-2 pe-4 text-left font-normal" scope="row">{MODULE_LABELS[module]}</th>
              {ACTIONS.map((action) => {
                const granted = hasGrant(role, module, action)
                return (
                  <td key={action} className="px-4 py-2 text-center">
                    <span aria-label={granted ? 'Concedido' : 'Sin acceso'} className={granted ? 'text-success' : 'text-muted/50'}>
                      {granted ? '✓' : '—'}
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Roles del sistema, solo lectura. Crear y editar roles queda pendiente (no hay RPC de escritura todavía). */
export function RolesList() {
  const { data, error, isLoading, refetch } = useRolesOverviewQuery()
  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} what="los roles" onRetry={refetch} />

  return (
    <div className="flex flex-col gap-4">
      {(data ?? []).map((role) => (
        <Card key={role.name} className="gap-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">{role.name}</h2>
                {role.fullAccess && <Chip size="sm" variant="soft">Acceso total del sistema</Chip>}
              </div>
              {role.description && <p className="mt-1 text-sm text-muted">{role.description}</p>}
            </div>
            <p className="text-sm text-muted">
              {role.userCount} {role.userCount === 1 ? 'usuario' : 'usuarios'}
            </p>
          </div>
          <PermissionMatrix role={role} />
        </Card>
      ))}
      <div>
        <Button isDisabled variant="secondary">Nuevo rol (próximamente)</Button>
      </div>
    </div>
  )
}
