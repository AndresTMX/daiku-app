import { FieldError, Label, ListBox, Select, type Key } from '@heroui/react'

export interface Option {
  id: string
  label: string
}

interface OptionSelectProps {
  label: string
  name: string
  options: Option[]
  value: string | null
  onChange: (id: string) => void
  placeholder?: string
  isDisabled?: boolean
  className?: string
}

/** Select de una sola elección sobre una lista simple de `{ id, label }`. */
export function OptionSelect({ label, name, options, value, onChange, placeholder, isDisabled, className }: OptionSelectProps) {
  return (
    <Select
      className={className}
      isDisabled={isDisabled}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={(key: Key | null) => key !== null && onChange(String(key))}
    >
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((option) => (
            <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
      <FieldError />
    </Select>
  )
}
