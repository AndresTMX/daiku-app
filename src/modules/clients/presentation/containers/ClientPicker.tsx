import { Autocomplete, Description, EmptyState, Label, ListBox, SearchField, type Key } from '@heroui/react'
import { useMemo, useState } from 'react'
import { useDebouncedValue } from '../../../../shared/hooks/useDebouncedValue'
import { useClientOptionsQuery } from '../../application/clientsAPI'
import { CLIENT_KIND_LABELS, type Client } from '../../domain/client'

interface ClientPickerProps {
  value: Client | null
  onChange: (client: Client | null) => void
  isRequired?: boolean
}

/**
 * Select con búsqueda sobre los clientes. Busca en la BD (nombre, teléfono o correo de contactos) y muestra
 * pocas coincidencias, por eso el filtro del cliente se desactiva: lo que llega ya está filtrado.
 */
export function ClientPicker({ value, onChange, isRequired }: ClientPickerProps) {
  const [text, setText] = useState('')
  const search = useDebouncedValue(text)
  const { data, isFetching } = useClientOptionsQuery(search)

  // El elegido siempre está en la lista: si la búsqueda cambia y ya no coincide, el campo seguiría mostrándolo.
  const options = useMemo(() => {
    const found = data ?? []
    return value && !found.some((client) => client.id === value.id) ? [value, ...found] : found
  }, [data, value])

  const onSelect = (key: Key | Key[] | null) => onChange(options.find((client) => client.id === key) ?? null)

  return (
    <Autocomplete
      allowsEmptyCollection
      isRequired={isRequired}
      name="client"
      placeholder="Buscar cliente"
      selectionMode="single"
      value={value?.id ?? null}
      onChange={onSelect}
    >
      <Label>Cliente</Label>
      <Autocomplete.Trigger>
        <Autocomplete.Value />
        <Autocomplete.ClearButton />
        <Autocomplete.Indicator />
      </Autocomplete.Trigger>
      <Autocomplete.Popover>
        <Autocomplete.Filter filter={() => true} inputValue={text} onInputChange={setText}>
          <SearchField autoFocus aria-label="Buscar cliente" name="search" variant="secondary">
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Nombre, teléfono o correo" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <ListBox
            items={options}
            renderEmptyState={() => <EmptyState>{isFetching ? 'Buscando…' : 'Ningún cliente coincide con la búsqueda.'}</EmptyState>}
          >
            {(client) => (
              <ListBox.Item id={client.id} textValue={client.name}>
                <div className="flex flex-col">
                  <Label>{client.name}</Label>
                  <Description>{CLIENT_KIND_LABELS[client.kind]}</Description>
                </div>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            )}
          </ListBox>
        </Autocomplete.Filter>
      </Autocomplete.Popover>
    </Autocomplete>
  )
}
