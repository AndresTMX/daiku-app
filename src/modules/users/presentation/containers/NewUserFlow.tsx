import { useState } from 'react'
import type { Credentials } from '../../domain/userAdmin'
import { CredentialsView } from '../components/CredentialsView'
import { NewUserForm } from './NewUserForm'

interface NewUserFlowProps {
  onClose: () => void
}

/**
 * El alta en dos vistas dentro del mismo drawer: formulario → credenciales. La contraseña vive solo en este
 * `useState`: al desmontarse el drawer se pierde (no hay copia en la caché, el store ni la URL).
 */
export function NewUserFlow({ onClose }: NewUserFlowProps) {
  const [credentials, setCredentials] = useState<Credentials | null>(null)
  if (credentials) {
    return <CredentialsView email={credentials.email} temporaryPassword={credentials.temporaryPassword} onDone={onClose} />
  }
  return <NewUserForm onCancel={onClose} onCreated={setCredentials} />
}
