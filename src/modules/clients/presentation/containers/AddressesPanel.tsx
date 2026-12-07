import { Button, useOverlayState } from '@heroui/react'
import { useState } from 'react'
import { useCan } from '../../../../core/auth/useCan'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { QueryState } from '../../../../shared/components/QueryState'
import { useAddressesQuery, useSetAddressActiveMutation } from '../../application/clientsAPI'
import type { ClientAddress } from '../../domain/client'
import { AddressesList } from '../components/AddressesList'
import { AddressDrawer } from '../drawers/AddressDrawer'

export function AddressesPanel({ clientId }: { clientId: string }) {
  const { data, error, isLoading, refetch } = useAddressesQuery(clientId)
  const canManage = useCan('clients', 'manage')
  const modal = useOverlayState()
  // El domicilio que se edita; `null` mientras el diálogo sirve para crear uno.
  const [editing, setEditing] = useState<ClientAddress | null>(null)
  const [setActive, activeState] = useSetAddressActiveMutation()

  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} what="los domicilios" onRetry={() => void refetch()} />

  const openNew = () => {
    setEditing(null)
    modal.open()
  }
  const openEdit = (address: ClientAddress) => {
    setEditing(address)
    modal.open()
  }

  return (
    <div className="flex flex-col gap-4">
      {canManage && (
        <div className="flex justify-end">
          <Button size="sm" onPress={openNew}>Agregar domicilio</Button>
        </div>
      )}
      <AddressesList
        addresses={data ?? []}
        onEdit={canManage ? openEdit : undefined}
        onToggleActive={canManage ? (address) => void setActive({ clientId, addressId: address.id, active: !address.active }) : undefined}
      />
      {activeState.error && <FormMessage message={activeState.error.message ?? 'No se pudo completar la acción.'} status="danger" />}
      <AddressDrawer address={editing} clientId={clientId} isOpen={modal.isOpen} onOpenChange={modal.setOpen} />
    </div>
  )
}
