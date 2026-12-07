import { Input, Label, TextArea, TextField } from '@heroui/react'

/** Campos de un domicilio (los mismos que el alta de domicilios del cliente). */
export function AddressFields({ prefix }: { prefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" name={`${prefix}Street`}>
        <Label>Calle y número</Label>
        <Input />
      </TextField>
      <TextField name={`${prefix}Neighborhood`}>
        <Label>Colonia</Label>
        <Input />
      </TextField>
      <TextField name={`${prefix}PostalCode`}>
        <Label>Código postal</Label>
        <Input inputMode="numeric" />
      </TextField>
      <TextField name={`${prefix}City`}>
        <Label>Ciudad</Label>
        <Input />
      </TextField>
      <TextField name={`${prefix}State`}>
        <Label>Estado</Label>
        <Input />
      </TextField>
      <TextField className="sm:col-span-2" name={`${prefix}Reference`}>
        <Label>Referencias para llegar</Label>
        <TextArea className="min-h-16" />
      </TextField>
    </div>
  )
}
