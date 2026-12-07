import { Button, useOverlayState } from '@heroui/react'
import { useState } from 'react'
import { useCan } from '../../../../core/auth/useCan'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { QueryState } from '../../../../shared/components/QueryState'
import {
  useContactRelationshipsQuery,
  useContactsQuery,
  useSetContactActiveMutation,
  useSetPrimaryContactMutation,
} from '../../application/clientsAPI'
import type { ClientContact } from '../../domain/client'
import { ContactsList } from '../components/ContactsList'
import { ContactDrawer } from '../drawers/ContactDrawer'

export function ContactsPanel({ clientId }: { clientId: string }) {
  const { data, error, isLoading, refetch } = useContactsQuery(clientId)
  const { data: relationships = [] } = useContactRelationshipsQuery()
  const canManage = useCan('clients', 'manage')
  const drawer = useOverlayState()
  // El contacto que se edita; `null` mientras el panel sirve para crear uno.
  const [editing, setEditing] = useState<ClientContact | null>(null)
  const [setPrimary, primaryState] = useSetPrimaryContactMutation()
  const [setActive, activeState] = useSetContactActiveMutation()
  const actionError = primaryState.error ?? activeState.error

  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} what="los contactos" onRetry={() => void refetch()} />

  const openNew = () => {
    setEditing(null)
    drawer.open()
  }
  const openEdit = (contact: ClientContact) => {
    setEditing(contact)
    drawer.open()
  }

  return (
    <div className="flex flex-col gap-4">
      {canManage && (
        <div className="flex justify-end">
          <Button size="sm" onPress={openNew}>Agregar contacto</Button>
        </div>
      )}
      <ContactsList
        actions={
          canManage
            ? {
                onEdit: openEdit,
                onSetPrimary: (contact) => void setPrimary({ clientId, contactId: contact.id }),
                onToggleActive: (contact) => void setActive({ clientId, contactId: contact.id, active: !contact.active }),
              }
            : undefined
        }
        contacts={data ?? []}
        relationships={relationships}
      />
      {actionError && <FormMessage message={actionError.message ?? 'No se pudo completar la acción.'} status="danger" />}
      <ContactDrawer clientId={clientId} contact={editing} isOpen={drawer.isOpen} onOpenChange={drawer.setOpen} />
    </div>
  )
}
