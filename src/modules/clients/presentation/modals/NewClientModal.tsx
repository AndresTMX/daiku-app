import { NewClientForm } from '../containers/NewClientForm'
import { FormModal } from './FormModal'

interface NewClientModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onCreated: (clientId: string) => void
}

export function NewClientModal({ isOpen, onOpenChange, onCreated }: NewClientModalProps) {
  return (
    <FormModal isOpen={isOpen} title="Nuevo cliente" onOpenChange={onOpenChange}>
      <NewClientForm
        onCancel={() => onOpenChange(false)}
        onSaved={(clientId) => {
          onOpenChange(false)
          onCreated(clientId)
        }}
      />
    </FormModal>
  )
}
