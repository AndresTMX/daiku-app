import { Button, Chip } from '@heroui/react'
import { formatStreet, isMapsUrl, type ClientAddress } from '../../domain/client'

interface AddressesListProps {
  addresses: ClientAddress[]
  /** Sin estas acciones la lista es de solo lectura (sin permiso `clients:manage`). */
  onEdit?: (address: ClientAddress) => void
  onToggleActive?: (address: ClientAddress) => void
}

export function AddressesList({ addresses, onEdit, onToggleActive }: AddressesListProps) {
  if (addresses.length === 0) return <p className="text-muted">Este cliente aún no tiene domicilios.</p>
  return (
    <ul className="flex flex-col gap-3">
      {addresses.map((address) => {
        const area = [address.neighborhood, address.city, address.state, address.postalCode].filter(Boolean).join(', ')
        return (
          <li
            key={address.id}
            className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border border-separator p-4 ${address.active ? '' : 'opacity-60'}`}
          >
            <div className="flex flex-col gap-1">
              <p className="flex items-center gap-2 font-medium">
                {address.label}
                {!address.active && <Chip size="sm" variant="soft">Archivado</Chip>}
              </p>
              <p className="text-sm">{formatStreet(address)}</p>
              {area && <p className="text-sm text-muted">{area}</p>}
              {address.reference && <p className="text-sm text-muted">Referencia: {address.reference}</p>}
              {/* La BD ya solo acepta enlaces de Google Maps; se vuelve a comprobar antes de pintarlo como <a>. */}
              {address.mapsUrl && isMapsUrl(address.mapsUrl) && (
                <a
                  className="w-fit text-sm text-accent underline-offset-2 hover:underline"
                  href={address.mapsUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Ver en Google Maps ↗
                </a>
              )}
            </div>
            {(onEdit || onToggleActive) && (
              <div className="flex gap-2">
                {onEdit && address.active && (
                  <Button size="sm" variant="secondary" onPress={() => onEdit(address)}>
                    Editar
                  </Button>
                )}
                {onToggleActive && (
                  <Button size="sm" variant="ghost" onPress={() => onToggleActive(address)}>
                    {address.active ? 'Archivar' : 'Reactivar'}
                  </Button>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
