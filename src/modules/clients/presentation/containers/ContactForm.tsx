import { Button, Checkbox, CheckboxGroup, FieldError, Form, Input, Label, Spinner, Switch, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useAddContactMutation } from '../../application/clientsAPI'
import { CONTACT_ROLES, CONTACT_ROLE_LABELS, parseContactForm } from '../../domain/client'

interface ContactFormProps {
  clientId: string
  onSaved: () => void
  onCancel: () => void
}

export function ContactForm({ clientId, onSaved, onCancel }: ContactFormProps) {
  const [addContact, { isLoading }] = useAddContactMutation()
  const [roles, setRoles] = useState<string[]>([])
  const [isPrimary, setIsPrimary] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string }>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = parseContactForm({
      name: String(form.get('name') ?? ''),
      phone: String(form.get('phone') ?? ''),
      email: String(form.get('email') ?? ''),
      roles,
      isPrimary,
    })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = await addContact({ clientId, input: parsed.value })
    if (result.error) setError(result.error.message ?? 'No se pudo guardar el contacto.')
    else onSaved()
  }

  return (
    <Form className="flex flex-col gap-4" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <TextField isRequired autoFocus name="name">
        <Label>Nombre</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField name="phone" type="tel">
        <Label>Teléfono</Label>
        <Input />
      </TextField>
      <TextField name="email">
        <Label>Correo</Label>
        <Input />
        <FieldError />
      </TextField>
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
      <Switch isSelected={isPrimary} onChange={setIsPrimary}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          Contacto principal
        </Switch.Content>
      </Switch>
      {error && <FormMessage message={error} status="danger" />}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onPress={onCancel}>Cancelar</Button>
        <Button isPending={isLoading} type="submit">
          {({ isPending }) => (
            <>
              {isPending ? <Spinner color="current" size="sm" /> : null}
              Guardar
            </>
          )}
        </Button>
      </div>
    </Form>
  )
}
