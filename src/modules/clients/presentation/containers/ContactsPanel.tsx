import { Button, useOverlayState } from '@heroui/react'
import { useCan } from '../../../../core/auth/useCan'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { QueryState } from '../../../../shared/components/QueryState'
import { useContactsQuery, useSetContactActiveMutation, useSetPrimaryContactMutation } from '../../application/clientsAPI'
import { ContactsList } from '../components/ContactsList'
import { ContactModal } from '../modals/ContactModal'

export function ContactsPanel({ clientId }: { clientId: string }) {
  const { data, error, isLoading, refetch } = useContactsQuery(clientId)
  const canManage = useCan('clients', 'manage')
  const modal = useOverlayState()
  const [setPrimary, primaryState] = useSetPrimaryContactMutation()
  const [setActive, activeState] = useSetContactActiveMutation()
  const actionError = primaryState.error ?? activeState.error

  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} what="los contactos" onRetry={() => void refetch()} />

  return (
    <div className="flex flex-col gap-4">
      {canManage && (
        <div className="flex justify-end">
          <Button size="sm" onPress={modal.open}>Agregar contacto</Button>
        </div>
      )}
      <ContactsList
        actions={
          canManage
            ? {
                onSetPrimary: (contact) => void setPrimary({ clientId, contactId: contact.id }),
                onToggleActive: (contact) => void setActive({ clientId, contactId: contact.id, active: !contact.active }),
              }
            : undefined
        }
        contacts={data ?? []}
      />
      {actionError && <FormMessage message={actionError.message ?? 'No se pudo completar la acción.'} status="danger" />}
      <ContactModal clientId={clientId} isOpen={modal.isOpen} onOpenChange={modal.setOpen} />
    </div>
  )
}
