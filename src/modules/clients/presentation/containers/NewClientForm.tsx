import { Button, FieldError, Form, Input, Label, ListBox, Select, Spinner, TextField, type Key } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useCreateClientMutation } from '../../application/clientsAPI'
import { CLIENT_KINDS, CLIENT_KIND_LABELS, parseClientForm } from '../../domain/client'

interface NewClientFormProps {
  onSaved: (clientId: string) => void
  onCancel: () => void
}

/** Alta mínima: nombre y tipo. Contactos, domicilios y comentarios se agregan después en el detalle. */
export function NewClientForm({ onSaved, onCancel }: NewClientFormProps) {
  const [createClient, { isLoading }] = useCreateClientMutation()
  const [kind, setKind] = useState<Key | null>('individual')
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; kind?: string }>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = parseClientForm({ kind: String(kind ?? ''), name: String(form.get('name') ?? '') })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = await createClient(parsed.value)
    if (result.error) setError(result.error.message ?? 'No se pudo crear el cliente.')
    else onSaved(result.data)
  }

  return (
    <Form className="flex flex-col gap-4" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <TextField isRequired autoFocus name="name">
        <Label>Nombre o razón social</Label>
        <Input />
        <FieldError />
      </TextField>
      <Select isRequired name="kind" value={kind} onChange={setKind}>
        <Label>Tipo de cliente</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {CLIENT_KINDS.map((value) => (
              <ListBox.Item key={value} id={value} textValue={CLIENT_KIND_LABELS[value]}>
                {CLIENT_KIND_LABELS[value]}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      {error && <FormMessage message={error} status="danger" />}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onPress={onCancel}>Cancelar</Button>
        <Button isPending={isLoading} type="submit">
          {({ isPending }) => (
            <>
              {isPending ? <Spinner color="current" size="sm" /> : null}
              Crear cliente
            </>
          )}
        </Button>
      </div>
    </Form>
  )
}
