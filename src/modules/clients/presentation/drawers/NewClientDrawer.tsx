import { NewClientForm } from '../containers/NewClientForm'
import { FormDrawer } from './FormDrawer'

interface NewClientDrawerProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onCreated: (clientId: string) => void
}

export function NewClientDrawer({ isOpen, onOpenChange, onCreated }: NewClientDrawerProps) {
  return (
    <FormDrawer isOpen={isOpen} title="Nuevo cliente" onOpenChange={onOpenChange}>
      <NewClientForm
        onCancel={() => onOpenChange(false)}
        onSaved={(clientId) => {
          onOpenChange(false)
          onCreated(clientId)
        }}
      />
    </FormDrawer>
  )
}
