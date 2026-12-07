import { ContactForm } from '../containers/ContactForm'
import { FormModal } from './FormModal'

interface ContactModalProps {
  clientId: string
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function ContactModal({ clientId, isOpen, onOpenChange }: ContactModalProps) {
  return (
    <FormModal isOpen={isOpen} title="Nuevo contacto" onOpenChange={onOpenChange}>
      <ContactForm clientId={clientId} onCancel={() => onOpenChange(false)} onSaved={() => onOpenChange(false)} />
    </FormModal>
  )
}
