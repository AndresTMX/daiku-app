import { skipToken } from '@reduxjs/toolkit/query'
import { useState } from 'react'
import { useContactsQuery, type ClientContact } from '../../../clients'
import { ContactFieldsGroup } from './ContactFieldsGroup'
import { OptionSelect, type Option } from '../components/OptionSelect'

const OTHER = '__other__'
const MAIN = '__main__'

const describe = (contact: ClientContact) => [contact.name, contact.phone].filter(Boolean).join(' · ')

/**
 * ¿Quién atiende en el sitio? Con un cliente existente se elige uno de sus contactos (el principal por defecto)
 * o se captura otro persona; con un cliente nuevo se usa el contacto principal capturado en el paso 1 u otro.
 */
export function SurveyContact({ clientId }: { clientId: string | null }) {
  const { data } = useContactsQuery(clientId ?? skipToken)
  const contacts = (data ?? []).filter((contact) => contact.active)
  const [choice, setChoice] = useState<string | null>(null)

  const options: Option[] =
    clientId === null
      ? [{ id: MAIN, label: 'El contacto principal del cliente' }, { id: OTHER, label: 'Otra persona…' }]
      : [...contacts.map((contact) => ({ id: contact.id, label: describe(contact) })), { id: OTHER, label: 'Otra persona…' }]
  const primary = contacts.find((contact) => contact.isPrimary) ?? contacts[0]
  const selected = choice ?? (clientId === null ? MAIN : (primary?.id ?? OTHER))

  return (
    <>
      <OptionSelect label="Atiende en el sitio" name="surveyContact" options={options} value={selected} onChange={setChoice} />
      {selected === OTHER && <ContactFieldsGroup prefix="survey" />}
    </>
  )
}
