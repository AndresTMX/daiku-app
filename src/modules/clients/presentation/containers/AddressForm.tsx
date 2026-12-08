import { Description, Drawer, FieldError, Form, Input, Label, TextArea, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useAddAddressMutation, useUpdateAddressMutation } from '../../application/clientsAPI'
import { LIMITS, parseAddressForm, type AddressField, type ClientAddress } from '../../domain/client'
import { DrawerFormActions } from '../components/DrawerFormActions'

interface AddressFormProps {
  clientId: string
  /** Con un domicilio el formulario lo edita; sin él crea uno nuevo. */
  address?: ClientAddress | null
  onSaved: () => void
  onCancel: () => void
}

const FIELDS: AddressField[] = ['label', 'street', 'exteriorNumber', 'interiorNumber', 'neighborhood', 'city', 'state', 'postalCode', 'reference', 'mapsUrl']

export function AddressForm({ clientId, address, onSaved, onCancel }: AddressFormProps) {
  const [addAddress, addState] = useAddAddressMutation()
  const [updateAddress, updateState] = useUpdateAddressMutation()
  const isLoading = addState.isLoading || updateState.isLoading
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<AddressField, string>>>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = parseAddressForm(Object.fromEntries(FIELDS.map((name) => [name, String(form.get(name) ?? '')])) as Record<AddressField, string>)
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = address
      ? await updateAddress({ clientId, addressId: address.id, input: parsed.value })
      : await addAddress({ clientId, input: parsed.value })
    if (result.error) setError(result.error.message ?? 'No se pudo guardar el domicilio.')
    else onSaved()
  }

  return (
    <Form className="mt-4 flex min-h-0 flex-1 flex-col" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <Drawer.Body className="flex flex-col gap-4">
        <TextField defaultValue={address?.label} maxLength={LIMITS.label} name="label">
          <Label>Etiqueta</Label>
          <Input placeholder="Principal, Obra, Oficina…" />
          <FieldError />
        </TextField>
        <TextField isRequired autoFocus defaultValue={address?.street} maxLength={LIMITS.street} name="street">
          <Label>Calle</Label>
          <Input />
          <FieldError />
        </TextField>
        <div className="grid grid-cols-2 gap-4">
          <TextField defaultValue={address?.exteriorNumber ?? ''} maxLength={20} name="exteriorNumber">
            <Label>Núm. exterior</Label>
            <Input placeholder="123 o S/N" />
            <FieldError />
          </TextField>
          <TextField defaultValue={address?.interiorNumber ?? ''} maxLength={20} name="interiorNumber">
            <Label>Núm. interior</Label>
            <Input />
            <FieldError />
          </TextField>
        </div>
        <TextField defaultValue={address?.neighborhood ?? ''} maxLength={LIMITS.area} name="neighborhood">
          <Label>Colonia</Label>
          <Input />
          <FieldError />
        </TextField>
        <div className="grid grid-cols-2 gap-4">
          <TextField defaultValue={address?.city ?? ''} maxLength={LIMITS.area} name="city">
            <Label>Ciudad</Label>
            <Input />
            <FieldError />
          </TextField>
          <TextField defaultValue={address?.state ?? ''} maxLength={LIMITS.area} name="state">
            <Label>Estado</Label>
            <Input />
            <FieldError />
          </TextField>
        </div>
        <TextField defaultValue={address?.postalCode ?? ''} maxLength={5} name="postalCode">
          <Label>Código postal</Label>
          <Input autoComplete="postal-code" className="tabular-nums" inputMode="numeric" placeholder="5 dígitos" />
          <FieldError />
        </TextField>
        <TextField defaultValue={address?.reference ?? ''} maxLength={LIMITS.reference} name="reference">
          <Label>Referencias</Label>
          <TextArea className="min-h-20" placeholder="Nivel, acceso, horario permitido…" />
          <FieldError />
        </TextField>
        <TextField defaultValue={address?.mapsUrl ?? ''} name="mapsUrl">
          <Label>Ubicación en Google Maps</Label>
          <Input inputMode="url" placeholder="https://maps.app.goo.gl/…" />
          <Description>En Maps usa «Compartir» y pega el enlace. Déjalo vacío para quitarla.</Description>
          <FieldError />
        </TextField>
        {error && <FormMessage message={error} status="danger" />}
      </Drawer.Body>
      <DrawerFormActions isPending={isLoading} onCancel={onCancel} />
    </Form>
  )
}
