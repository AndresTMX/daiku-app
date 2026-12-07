import { Button, useOverlayState } from '@heroui/react'
import { useCan } from '../../../../core/auth/useCan'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { QueryState } from '../../../../shared/components/QueryState'
import { useAddressesQuery, useSetAddressActiveMutation } from '../../application/clientsAPI'
import { AddressesList } from '../components/AddressesList'
import { AddressModal } from '../modals/AddressModal'

export function AddressesPanel({ clientId }: { clientId: string }) {
  const { data, error, isLoading, refetch } = useAddressesQuery(clientId)
  const canManage = useCan('clients', 'manage')
  const modal = useOverlayState()
  const [setActive, activeState] = useSetAddressActiveMutation()

  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} what="los domicilios" onRetry={() => void refetch()} />

  return (
    <div className="flex flex-col gap-4">
      {canManage && (
        <div className="flex justify-end">
          <Button size="sm" onPress={modal.open}>Agregar domicilio</Button>
        </div>
      )}
      <AddressesList
        addresses={data ?? []}
        onToggleActive={canManage ? (address) => void setActive({ clientId, addressId: address.id, active: !address.active }) : undefined}
      />
      {activeState.error && <FormMessage message={activeState.error.message ?? 'No se pudo completar la acción.'} status="danger" />}
      <AddressModal clientId={clientId} isOpen={modal.isOpen} onOpenChange={modal.setOpen} />
    </div>
  )
}
