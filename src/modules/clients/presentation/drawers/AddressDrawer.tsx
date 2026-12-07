import type { ClientAddress } from '../../domain/client'
import { AddressForm } from '../containers/AddressForm'
import { FormDrawer } from './FormDrawer'

interface AddressDrawerProps {
  clientId: string
  /** El domicilio a editar; `null` para uno nuevo. */
  address: ClientAddress | null
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function AddressDrawer({ clientId, address, isOpen, onOpenChange }: AddressDrawerProps) {
  return (
    <FormDrawer isOpen={isOpen} title={address ? 'Editar domicilio' : 'Nuevo domicilio'} onOpenChange={onOpenChange}>
      {/* `key` reinicia el formulario al cambiar de domicilio: sus campos toman el valor inicial una sola vez. */}
      <AddressForm
        key={address?.id ?? 'new'}
        address={address}
        clientId={clientId}
        onCancel={() => onOpenChange(false)}
        onSaved={() => onOpenChange(false)}
      />
    </FormDrawer>
  )
}
