import { useOutletContext } from 'react-router'
import { QueryState } from '../../../../shared/components/QueryState'
import { PersonAvatar } from '../../../../shared/components/PersonAvatar'
import { useUserDirectoryQuery } from '../../../users'
import { useProjectHistoryQuery, useProjectStatusesQuery } from '../../application/projectsAPI'
import { formatDateTime, type Project } from '../../domain/project'

/** Historial de cambios de estatus (append-only). El alta aparece como el primer movimiento. */
export function ProjectHistory() {
  const project = useOutletContext<Project>()
  const { data: history, error, isLoading, refetch } = useProjectHistoryQuery(project.id)
  const { data: statuses } = useProjectStatusesQuery()
  const { data: directory } = useUserDirectoryQuery()

  if (isLoading || error || !history) return <QueryState error={error} isLoading={isLoading} what="el historial" onRetry={() => void refetch()} />

  const nameOf = (code: string) => statuses?.find((status) => status.code === code)?.name ?? code

  return (
    <ol className="flex flex-col gap-3">
      {history.map((entry) => {
        const author = directory?.find((item) => item.id === entry.changedBy)
        return (
          <li key={entry.id} className="flex items-start gap-3 rounded-xl border border-separator p-4" data-testid="history-entry">
            <PersonAvatar name={author?.name ?? 'Sistema'} />
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium">
                {entry.fromCode ? `${nameOf(entry.fromCode)} → ${nameOf(entry.toCode)}` : `Prospecto creado · ${nameOf(entry.toCode)}`}
              </p>
              <p className="text-xs text-muted">
                {author?.name ?? 'Sistema'} · {formatDateTime(entry.changedAt, project.timezone)}
              </p>
              {entry.reason && entry.reason !== 'created' && <p className="text-sm">{entry.reason}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
