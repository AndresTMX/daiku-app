import { NewUserFlow } from '../containers/NewUserFlow'
import { FormDrawer } from './FormDrawer'

interface NewUserDrawerProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function NewUserDrawer({ isOpen, onOpenChange }: NewUserDrawerProps) {
  return (
    <FormDrawer isOpen={isOpen} title="Nuevo usuario" onOpenChange={onOpenChange}>
      {/* Montado solo con el drawer abierto: cerrarlo destruye el estado local y, con él, la contraseña. */}
      {isOpen && <NewUserFlow onClose={() => onOpenChange(false)} />}
    </FormDrawer>
  )
}
