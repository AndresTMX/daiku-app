import { AddressForm } from '../containers/AddressForm'
import { FormModal } from './FormModal'

interface AddressModalProps {
  clientId: string
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function AddressModal({ clientId, isOpen, onOpenChange }: AddressModalProps) {
  return (
    <FormModal isOpen={isOpen} title="Nuevo domicilio" onOpenChange={onOpenChange}>
      <AddressForm clientId={clientId} onCancel={() => onOpenChange(false)} onSaved={() => onOpenChange(false)} />
    </FormModal>
  )
}
