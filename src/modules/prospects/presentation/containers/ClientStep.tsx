import { FieldError, Input, Label, Radio, RadioGroup, TextField } from '@heroui/react'
import { useState } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { CLIENT_KINDS, CLIENT_KIND_LABELS, ClientPicker, type Client } from '../../../clients'
import { ContactFieldsGroup } from './ContactFieldsGroup'
import { OptionSelect } from '../components/OptionSelect'
import { Group, Step } from '../components/Step'

export type ClientMode = 'existing' | 'new'

interface ClientStepProps {
  mode: ClientMode
  onModeChange: (mode: ClientMode) => void
  client: Client | null
  onClientChange: (client: Client | null) => void
  /** Mensaje cuando se intentó guardar sin elegir cliente. */
  error?: string
}

const KIND_OPTIONS = CLIENT_KINDS.map((id) => ({ id, label: CLIENT_KIND_LABELS[id] }))

export function ClientStep({ mode, onModeChange, client, onClientChange, error }: ClientStepProps) {
  const [kind, setKind] = useState<string>('individual')

  return (
    <Step number={1} title="Cliente">
      <RadioGroup name="clientMode" orientation="horizontal" value={mode} onChange={(value) => onModeChange(value as ClientMode)}>
        <Label>¿Quién es el cliente?</Label>
        <Radio value="existing">
          <Radio.Content>
            <Radio.Control>
              <Radio.Indicator />
            </Radio.Control>
            Cliente existente
          </Radio.Content>
        </Radio>
        <Radio value="new">
          <Radio.Content>
            <Radio.Control>
              <Radio.Indicator />
            </Radio.Control>
            Cliente nuevo
          </Radio.Content>
        </Radio>
      </RadioGroup>

      {mode === 'existing' ? (
        <>
          <ClientPicker value={client} onChange={onClientChange} />
          {error && <FormMessage message={error} status="danger" />}
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField className="sm:col-span-2" name="newClientName">
              <Label>Nombre o razón social</Label>
              <Input />
              <FieldError />
            </TextField>
            <OptionSelect label="Tipo de cliente" name="newClientKind" options={KIND_OPTIONS} value={kind} onChange={setKind} />
          </div>
          <Group title="Contacto principal">
            <ContactFieldsGroup prefix="newClient" />
          </Group>
        </>
      )}
    </Step>
  )
}
