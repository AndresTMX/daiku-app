import { Checkbox, CheckboxGroup, Drawer, FieldError, Form, Input, Label, ListBox, Select, Switch, TextField, type Key } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useAddContactMutation, useContactRelationshipsQuery, useUpdateContactMutation } from '../../application/clientsAPI'
import { CONTACT_ROLES, CONTACT_ROLE_LABELS, LIMITS, parseContactForm, type ClientContact } from '../../domain/client'
import { DrawerFormActions } from '../components/DrawerFormActions'

/** Clave de «Sin especificar»: un Select no admite una opción vacía, así que se usa una clave propia. */
const NO_RELATIONSHIP = '__none__'

interface ContactFormProps {
  clientId: string
  /** Con un contacto el formulario lo edita; sin él crea uno nuevo. */
  contact?: ClientContact | null
  onSaved: () => void
  onCancel: () => void
}

export function ContactForm({ clientId, contact, onSaved, onCancel }: ContactFormProps) {
  const [addContact, addState] = useAddContactMutation()
  const [updateContact, updateState] = useUpdateContactMutation()
  const isLoading = addState.isLoading || updateState.isLoading
  const { data: relationships = [] } = useContactRelationshipsQuery()
  const [relationship, setRelationship] = useState<Key | null>(contact?.relationship ?? NO_RELATIONSHIP)
  const [roles, setRoles] = useState<string[]>(contact?.roles ?? [])
  const [isPrimary, setIsPrimary] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; email?: string }>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = parseContactForm({
      name: String(form.get('name') ?? ''),
      phone: String(form.get('phone') ?? ''),
      email: String(form.get('email') ?? ''),
      roles,
      relationship: relationship === NO_RELATIONSHIP ? '' : String(relationship ?? ''),
      isPrimary,
    })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = contact
      ? await updateContact({ clientId, contactId: contact.id, input: parsed.value })
      : await addContact({ clientId, input: parsed.value })
    if (result.error) setError(result.error.message ?? 'No se pudo guardar el contacto.')
    else onSaved()
  }

  return (
    <Form className="mt-4 flex min-h-0 flex-1 flex-col" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <Drawer.Body className="flex flex-col gap-4">
        <TextField isRequired autoFocus defaultValue={contact?.name} maxLength={LIMITS.name} name="name">
          <Label>Nombre</Label>
          <Input />
          <FieldError />
        </TextField>
        <TextField defaultValue={contact?.phone ?? ''} maxLength={20} name="phone" type="tel">
          <Label>Teléfono</Label>
          <Input autoComplete="tel" className="tabular-nums" inputMode="tel" placeholder="55 1234 5678" />
          <FieldError />
        </TextField>
        <TextField defaultValue={contact?.email ?? ''} maxLength={254} name="email">
          <Label>Correo</Label>
          <Input autoCapitalize="none" autoComplete="email" inputMode="email" placeholder="nombre@dominio.com" spellCheck={false} />
          <FieldError />
        </TextField>
        <Select name="relationship" value={relationship} onChange={setRelationship}>
          <Label>Relación con el cliente</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              <ListBox.Item id={NO_RELATIONSHIP} textValue="Sin especificar">
                Sin especificar
                <ListBox.ItemIndicator />
              </ListBox.Item>
              {relationships.map((item) => (
                <ListBox.Item key={item.code} id={item.code} textValue={item.name}>
                  {item.name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
        <CheckboxGroup name="roles" value={roles} onChange={setRoles}>
          <Label>Papel en el trabajo</Label>
          {CONTACT_ROLES.map((role) => (
            <Checkbox key={role} value={role}>
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                {CONTACT_ROLE_LABELS[role]}
              </Checkbox.Content>
            </Checkbox>
          ))}
        </CheckboxGroup>
        {/* Quién es el principal cambia con «Hacer principal» en la lista (así nunca hay dos), no al editar. */}
        {!contact && (
          <Switch isSelected={isPrimary} onChange={setIsPrimary}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              Contacto principal
            </Switch.Content>
          </Switch>
        )}
        {error && <FormMessage message={error} status="danger" />}
      </Drawer.Body>
      <DrawerFormActions isPending={isLoading} onCancel={onCancel} />
    </Form>
  )
}
