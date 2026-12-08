import type { Credentials } from '../../domain/userAdmin'
import { CredentialsView } from '../components/CredentialsView'
import { FormDrawer } from './FormDrawer'

interface CredentialsDrawerProps {
  /** Las credenciales a mostrar; `null` lo mantiene cerrado. Las guarda el padre en un `useState`. */
  credentials: Credentials | null
  onClose: () => void
}

/** Muestra la contraseña temporal de un restablecimiento. */
export function CredentialsDrawer({ credentials, onClose }: CredentialsDrawerProps) {
  return (
    <FormDrawer isOpen={credentials !== null} title="Nueva contraseña temporal" onOpenChange={(open) => !open && onClose()}>
      {credentials && <CredentialsView email={credentials.email} temporaryPassword={credentials.temporaryPassword} onDone={onClose} />}
    </FormDrawer>
  )
}
