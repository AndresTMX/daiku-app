import { Button, FieldError, Form, Input, Label, Spinner, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useAddAddressMutation } from '../../application/clientsAPI'
import { parseAddressForm } from '../../domain/client'

interface AddressFormProps {
  clientId: string
  onSaved: () => void
  onCancel: () => void
}

export function AddressForm({ clientId, onSaved, onCancel }: AddressFormProps) {
  const [addAddress, { isLoading }] = useAddAddressMutation()
  const [fieldErrors, setFieldErrors] = useState<{ street?: string }>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (name: string) => String(form.get(name) ?? '')
    const parsed = parseAddressForm({
      label: text('label'),
      street: text('street'),
      neighborhood: text('neighborhood'),
      city: text('city'),
      state: text('state'),
      postalCode: text('postalCode'),
      reference: text('reference'),
    })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = await addAddress({ clientId, input: parsed.value })
    if (result.error) setError(result.error.message ?? 'No se pudo guardar el domicilio.')
    else onSaved()
  }

  return (
    <Form className="flex flex-col gap-4" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <TextField name="label">
        <Label>Etiqueta</Label>
        <Input placeholder="Principal, Obra, Oficina…" />
      </TextField>
      <TextField isRequired autoFocus name="street">
        <Label>Calle y número</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField name="neighborhood">
        <Label>Colonia</Label>
        <Input />
      </TextField>
      <div className="grid grid-cols-2 gap-4">
        <TextField name="city">
          <Label>Ciudad</Label>
          <Input />
        </TextField>
        <TextField name="state">
          <Label>Estado</Label>
          <Input />
        </TextField>
      </div>
      <TextField name="postalCode">
        <Label>Código postal</Label>
        <Input inputMode="numeric" />
      </TextField>
      <TextField name="reference">
        <Label>Referencias</Label>
        <Input placeholder="Nivel, acceso, horario permitido…" />
      </TextField>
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
