import { Button, Chip } from '@heroui/react'
import { CONTACT_ROLE_LABELS, type ClientContact, type ContactRelationship } from '../../domain/client'

interface ContactsListProps {
  contacts: ClientContact[]
  /** Catálogo para mostrar el nombre de la relación; si falta un código se muestra tal cual. */
  relationships: ContactRelationship[]
  /** Sin esto la lista es de solo lectura (sin permiso `clients:manage`). */
  actions?: {
    onEdit: (contact: ClientContact) => void
    onSetPrimary: (contact: ClientContact) => void
    onToggleActive: (contact: ClientContact) => void
  }
}

export function ContactsList({ contacts, relationships, actions }: ContactsListProps) {
  if (contacts.length === 0) return <p className="text-muted">Este cliente aún no tiene contactos.</p>
  const relationshipName = (code: string) => relationships.find((item) => item.code === code)?.name ?? code
  return (
    <ul className="flex flex-col gap-3">
      {contacts.map((contact) => (
        <li
          key={contact.id}
          className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border border-separator p-4 ${contact.active ? '' : 'opacity-60'}`}
        >
          <div className="flex flex-col gap-1">
            <p className="flex flex-wrap items-center gap-2 font-medium">
              {contact.name}
              {contact.relationship && (
                <span className="text-sm font-normal text-muted" data-testid="contact-relationship">
                  {relationshipName(contact.relationship)}
                </span>
              )}
              {contact.isPrimary && <Chip color="accent" size="sm" variant="soft">Principal</Chip>}
              {!contact.active && <Chip size="sm" variant="soft">Archivado</Chip>}
            </p>
            <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-muted">
              {contact.phone && <span className="whitespace-nowrap tabular-nums">{contact.phone}</span>}
              {contact.email && <span className="break-all">{contact.email}</span>}
              {!contact.phone && !contact.email && 'Sin teléfono ni correo'}
            </p>
            {contact.roles.length > 0 && (
              <p className="flex flex-wrap gap-1">
                {contact.roles.map((role) => (
                  <Chip key={role} size="sm" variant="secondary">{CONTACT_ROLE_LABELS[role]}</Chip>
                ))}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap gap-2">
              {contact.active && (
                <Button size="sm" variant="secondary" onPress={() => actions.onEdit(contact)}>
                  Editar
                </Button>
              )}
              {contact.active && !contact.isPrimary && (
                <Button size="sm" variant="secondary" onPress={() => actions.onSetPrimary(contact)}>
                  Hacer principal
                </Button>
              )}
              <Button size="sm" variant="ghost" onPress={() => actions.onToggleActive(contact)}>
                {contact.active ? 'Archivar' : 'Reactivar'}
              </Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
