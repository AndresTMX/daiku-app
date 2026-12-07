import type { ClientContact } from '../../domain/client'
import { ContactForm } from '../containers/ContactForm'
import { FormDrawer } from './FormDrawer'

interface ContactDrawerProps {
  clientId: string
  /** El contacto a editar; `null` para uno nuevo. */
  contact: ClientContact | null
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function ContactDrawer({ clientId, contact, isOpen, onOpenChange }: ContactDrawerProps) {
  return (
    <FormDrawer isOpen={isOpen} title={contact ? 'Editar contacto' : 'Nuevo contacto'} onOpenChange={onOpenChange}>
      {/* `key` reinicia el formulario al cambiar de contacto: sus campos toman el valor inicial una sola vez. */}
      <ContactForm
        key={contact?.id ?? 'new'}
        clientId={clientId}
        contact={contact}
        onCancel={() => onOpenChange(false)}
        onSaved={() => onOpenChange(false)}
      />
    </FormDrawer>
  )
}
