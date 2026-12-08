import { Description, FieldError, Input, Label, TextArea, TextField } from '@heroui/react'
import { isMapsUrl } from '../../../clients'
import { checkName, checkPostalCode, checkStreetNumber } from '../../../../shared/utils/sanitize'

const validateText = (what: string, max: number) => (value: string) => { const result = checkName(value, { what, max }); return result.ok ? null : result.error }
const validateNumber = (value: string) => { const result = checkStreetNumber(value); return result.ok ? null : result.error }
const validatePostal = (value: string) => { const result = checkPostalCode(value); return result.ok ? null : result.error }

const validateMapsUrl = (value: string) =>
  value.trim() === '' || isMapsUrl(value.trim()) ? null : 'Pega un enlace de Google Maps (https://maps.app.goo.gl/… o https://www.google.com/maps/…).'

/** Campos de un domicilio (los mismos que el alta de domicilios del cliente). */
export function AddressFields({ prefix }: { prefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" maxLength={120} name={`${prefix}Street`} validate={validateText('la calle', 120)}>
        <Label>Calle</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField maxLength={20} name={`${prefix}ExteriorNumber`} validate={validateNumber}>
        <Label>Núm. exterior</Label>
        <Input placeholder="123 o S/N" />
        <FieldError />
      </TextField>
      <TextField maxLength={20} name={`${prefix}InteriorNumber`} validate={validateNumber}>
        <Label>Núm. interior</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField maxLength={80} name={`${prefix}Neighborhood`} validate={validateText('la colonia', 80)}>
        <Label>Colonia</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField maxLength={5} name={`${prefix}PostalCode`} validate={validatePostal}>
        <Label>Código postal</Label>
        <Input className="tabular-nums" inputMode="numeric" placeholder="5 dígitos" />
        <FieldError />
      </TextField>
      <TextField maxLength={80} name={`${prefix}City`} validate={validateText('la ciudad', 80)}>
        <Label>Ciudad</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField maxLength={80} name={`${prefix}State`} validate={validateText('el estado', 80)}>
        <Label>Estado</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField className="sm:col-span-2" name={`${prefix}Reference`}>
        <Label>Referencias para llegar</Label>
        <TextArea className="min-h-16" maxLength={500} />
        <FieldError />
      </TextField>
      <TextField className="sm:col-span-2" name={`${prefix}MapsUrl`} validate={validateMapsUrl}>
        <Label>Ubicación en Google Maps</Label>
        <Input inputMode="url" placeholder="https://maps.app.goo.gl/…" />
        <Description>En Maps usa «Compartir» y pega el enlace.</Description>
        <FieldError />
      </TextField>
    </div>
  )
}
