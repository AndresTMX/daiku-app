import { Chip } from '@heroui/react'
import { useOutletContext } from 'react-router'
import { formatStreet, isMapsUrl, useAddressesQuery } from '../../../clients'
import { useUserDirectoryQuery } from '../../../users'
import { daysSince, formatDateTime, STAGE_LABELS, type Project } from '../../domain/project'
import { statusTone } from '../../domain/statusTone'

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  )
}

/** Resumen del proyecto: estado, responsable, domicilio de la obra y descripción. */
export function ProjectSummary() {
  const project = useOutletContext<Project>()
  const { data: addresses } = useAddressesQuery(project.clientId)
  const { data: directory } = useUserDirectoryQuery()
  const address = addresses?.find((item) => item.id === project.addressId)
  const responsible = directory?.find((item) => item.id === project.responsibleId)
  const idle = daysSince(project.statusChangedAt)

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid gap-5 sm:grid-cols-2">
        <Fact label="Estado">
          <span className="flex flex-wrap items-center gap-2">
            <Chip size="sm" variant="secondary">{STAGE_LABELS[project.stage]}</Chip>
            <Chip className={statusTone(project.statusCode).chip} size="sm" variant="soft">{project.statusName}</Chip>
          </span>
        </Fact>
        <Fact label="Último movimiento">
          {formatDateTime(project.statusChangedAt, project.timezone)}
          <span className="text-muted"> · {idle === 0 ? 'hoy' : `hace ${idle} ${idle === 1 ? 'día' : 'días'}`}</span>
        </Fact>
        <Fact label="Responsable">{responsible?.name ?? '—'}</Fact>
        <Fact label="Sucursal">{project.branchName}</Fact>
        <Fact label="Domicilio de la obra">
          {address ? (
            <span className="flex flex-col gap-1">
              <span>{formatStreet(address)}</span>
              <span className="text-muted">{[address.neighborhood, address.city, address.state].filter(Boolean).join(', ')}</span>
              {address.mapsUrl && isMapsUrl(address.mapsUrl) && (
                <a className="w-fit text-accent underline-offset-2 hover:underline" href={address.mapsUrl} rel="noopener noreferrer" target="_blank">
                  Ver en Google Maps ↗
                </a>
              )}
            </span>
          ) : (
            <span className="text-muted">Sin domicilio</span>
          )}
        </Fact>
        <Fact label="Creado">{formatDateTime(project.createdAt, project.timezone)}</Fact>
      </dl>
      <div>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Descripción</h2>
        <p className="whitespace-pre-line text-sm">{project.description ?? <span className="text-muted">Sin descripción.</span>}</p>
      </div>
    </div>
  )
}
