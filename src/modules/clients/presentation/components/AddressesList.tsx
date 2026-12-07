import { Button, Chip } from '@heroui/react'
import type { ClientAddress } from '../../domain/client'

interface AddressesListProps {
  addresses: ClientAddress[]
  /** Sin esto la lista es de solo lectura (sin permiso `clients:manage`). */
  onToggleActive?: (address: ClientAddress) => void
}

export function AddressesList({ addresses, onToggleActive }: AddressesListProps) {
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
              <p className="text-sm">{address.street}</p>
              {area && <p className="text-sm text-muted">{area}</p>}
              {address.reference && <p className="text-sm text-muted">Referencia: {address.reference}</p>}
            </div>
            {onToggleActive && (
              <Button size="sm" variant="ghost" onPress={() => onToggleActive(address)}>
                {address.active ? 'Archivar' : 'Reactivar'}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
