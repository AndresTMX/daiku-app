import { Button, Drawer } from '@heroui/react'
import { useState } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'

interface CredentialsViewProps {
  email: string
  temporaryPassword: string
  onDone: () => void
}

/**
 * Credenciales de un solo uso, dentro de un drawer. Presentacional: recibe los valores por props y solo toca el
 * portapapeles del navegador. La contraseña no se guarda aquí ni se escribe en ningún log.
 */
export function CredentialsView({ email, temporaryPassword, onDone }: CredentialsViewProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Drawer.Body className="mt-4 flex flex-col gap-4">
        <FormMessage
          message="Esta contraseña no se volverá a mostrar. Entrégala por un canal seguro; el usuario deberá cambiarla al entrar."
          status="danger"
        />
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="text-sm text-muted">Correo</dt>
            <dd className="break-all font-medium" data-testid="credentials-email">{email}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Contraseña temporal</dt>
            <dd className="flex items-center gap-2">
              <code className="min-w-0 flex-1 select-all break-all rounded-md bg-default px-2 py-1 font-mono" data-testid="temporary-password">
                {temporaryPassword}
              </code>
              <Button size="sm" variant="secondary" onPress={() => void copy()}>
                {copyState === 'copied' ? 'Copiada' : 'Copiar'}
              </Button>
            </dd>
          </div>
        </dl>
        <p aria-live="polite" className="text-sm text-muted">
          {copyState === 'copied' && 'Contraseña copiada al portapapeles.'}
          {copyState === 'failed' && 'No se pudo copiar. Selecciona la contraseña y cópiala a mano.'}
        </p>
      </Drawer.Body>
      <Drawer.Footer>
        <Button onPress={onDone}>Listo</Button>
      </Drawer.Footer>
    </div>
  )
}
