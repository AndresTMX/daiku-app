import { Input, Label, TextField } from '@heroui/react'

/** Campos de una persona de contacto. `prefix` evita que dos juegos de campos compartan `name` en el formulario. */
export function ContactFields({ prefix }: { prefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" name={`${prefix}ContactName`}>
        <Label>Nombre del contacto</Label>
        <Input />
      </TextField>
      <TextField name={`${prefix}ContactPhone`} type="tel">
        <Label>Teléfono</Label>
        <Input />
      </TextField>
      <TextField name={`${prefix}ContactEmail`} type="email">
        <Label>Correo</Label>
        <Input />
      </TextField>
    </div>
  )
}
