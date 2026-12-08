import { FieldError, Input, Label, TextField } from '@heroui/react'
import { checkEmail, checkName, checkPhone } from '../../../../shared/utils/sanitize'
import { NONE } from '../../domain/prospect'
import { OptionSelect, type Option } from './OptionSelect'

const validateName = (value: string) => { const result = checkName(value, { what: 'el nombre', max: 120 }); return result.ok ? null : result.error }
const validatePhone = (value: string) => { const result = checkPhone(value); return result.ok ? null : result.error }
const validateEmail = (value: string) => { const result = checkEmail(value); return result.ok ? null : result.error }


interface ContactFieldsProps {
  /** Evita que dos juegos de campos compartan `name` en el formulario. */
  prefix: string
  /** Catálogo de relaciones con el cliente (`code`/`name`). Se pide en el container, no aquí. */
  relationships: Option[]
  relationship: string | null
  onRelationshipChange: (code: string) => void
}

/** Campos de una persona de contacto. */
export function ContactFields({ prefix, relationships, relationship, onRelationshipChange }: ContactFieldsProps) {
  const options: Option[] = [{ id: NONE, label: 'Sin especificar' }, ...relationships]
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" maxLength={120} name={`${prefix}ContactName`} validate={validateName}>
        <Label>Nombre del contacto</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField maxLength={20} name={`${prefix}ContactPhone`} type="tel" validate={validatePhone}>
        <Label>Teléfono</Label>
        <Input autoComplete="off" className="tabular-nums" inputMode="tel" placeholder="55 1234 5678" />
        <FieldError />
      </TextField>
      <TextField maxLength={254} name={`${prefix}ContactEmail`} validate={validateEmail}>
        <Label>Correo</Label>
        <Input autoCapitalize="none" inputMode="email" placeholder="nombre@dominio.com" spellCheck={false} />
        <FieldError />
      </TextField>
      <OptionSelect
        className="sm:col-span-2"
        label="Relación con el cliente"
        name={`${prefix}ContactRelationship`}
        options={options}
        value={relationship ?? NONE}
        onChange={onRelationshipChange}
      />
    </div>
  )
}
