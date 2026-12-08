import { Button, Modal, Spinner } from '@heroui/react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import type { AccountUser } from '../../domain/userAccount'

export type UserActionKind = 'reset' | 'suspend' | 'reactivate'

export interface PendingUserAction {
  kind: UserActionKind
  user: AccountUser
}

const COPY: Record<UserActionKind, { title: string; confirm: string; body: (user: AccountUser) => string }> = {
  reset: {
    title: 'Restablecer contraseña',
    confirm: 'Restablecer',
    body: (u) => `Se generará una contraseña temporal nueva para ${u.name} (${u.email}) y la actual dejará de servir. Deberá cambiarla al entrar.`,
  },
  suspend: {
    title: 'Suspender usuario',
    confirm: 'Suspender',
    body: (u) => `${u.name} (${u.email}) no podrá iniciar sesión hasta que lo reactives.`,
  },
  reactivate: {
    title: 'Reactivar usuario',
    confirm: 'Reactivar',
    body: (u) => `${u.name} (${u.email}) podrá volver a iniciar sesión.`,
  },
}

interface UserActionModalProps {
  action: PendingUserAction
  isPending: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmación corta de una acción sobre un usuario. Solo presentación: el padre ejecuta la acción. */
export function UserActionModal({ action, isPending, error, onConfirm, onCancel }: UserActionModalProps) {
  const copy = COPY[action.kind]
  return (
    <Modal.Backdrop isDismissable={!isPending} isOpen onOpenChange={(open) => !open && !isPending && onCancel()}>
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-md">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>{copy.title}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="flex flex-col gap-3 p-1">
            <p>{copy.body(action.user)}</p>
            {error && <FormMessage message={error} status="danger" />}
          </Modal.Body>
          <Modal.Footer>
            <Button isDisabled={isPending} variant="secondary" onPress={onCancel}>
              Cancelar
            </Button>
            <Button isPending={isPending} variant={action.kind === 'suspend' ? 'danger' : 'primary'} onPress={onConfirm}>
              {({ isPending: pending }) => (
                <>
                  {pending ? <Spinner color="current" size="sm" /> : null}
                  {copy.confirm}
                </>
              )}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  )
}
