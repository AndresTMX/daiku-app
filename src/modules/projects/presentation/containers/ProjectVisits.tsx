import { Chip } from '@heroui/react'
import { useOutletContext } from 'react-router'
import { QueryState } from '../../../../shared/components/QueryState'
import { formatStreet, useAddressesQuery, useContactsQuery } from '../../../clients'
import { useUserDirectoryQuery } from '../../../users'
import { useProjectVisitsQuery } from '../../application/projectsAPI'
import { formatDateTime, VISIT_STATUS_LABELS, type Project } from '../../domain/project'
import { SurveyInventoryPreviewSection } from './SurveyInventoryPreviewSection'

/** Levantamientos (visitas) del proyecto: cuándo, quién va, dónde y con quién. Solo lectura por ahora. */
export function ProjectVisits() {
  const project = useOutletContext<Project>()
  const { data: visits, error, isLoading, refetch } = useProjectVisitsQuery(project.id)
  const { data: addresses } = useAddressesQuery(project.clientId)
  const { data: contacts } = useContactsQuery(project.clientId)
  const { data: directory } = useUserDirectoryQuery()

  return (
    <>
      {isLoading || error || !visits ? (
        <QueryState error={error} isLoading={isLoading} what="los levantamientos" onRetry={() => void refetch()} />
      ) : visits.length === 0 ? (
        <p className="text-sm text-muted">Este proyecto no tiene levantamientos agendados.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visits.map((visit) => {
            const address = addresses?.find((item) => item.id === visit.addressId)
            const contact = contacts?.find((item) => item.id === visit.contactId)
            const responsible = directory?.find((item) => item.id === visit.responsibleId)
            return (
              <li key={visit.id} className="flex flex-col gap-1 rounded-xl border border-separator p-4" data-testid="visit">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {formatDateTime(visit.startsAt, project.timezone)}
                  <Chip size="sm" variant="soft">{VISIT_STATUS_LABELS[visit.status]}</Chip>
                </p>
                <p className="text-sm">Va: {responsible?.name ?? '—'}</p>
                <p className="text-sm">Dónde: {address ? formatStreet(address) : '—'}</p>
                <p className="text-sm">Atiende: {contact ? [contact.name, contact.phone].filter(Boolean).join(' · ') : '—'}</p>
              </li>
            )
          })}
        </ul>
      )}
      <SurveyInventoryPreviewSection />
    </>
  )
}
