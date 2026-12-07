import { Description, Input, Label, TextField } from '@heroui/react'
import { useMemo, useState } from 'react'
import { useAuth } from '../../../../core/auth/useAuth'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useUserDirectoryQuery } from '../../../users'
import { Group, Step } from '../components/Step'
import { OptionSelect } from '../components/OptionSelect'
import { SurveyContact } from './SurveyContact'
import { SurveyPlace } from './SurveyPlace'

/** `clientId` es el cliente existente elegido en el paso 1; `null` si es nuevo o aún no se elige. */
export function SurveyStep({ clientId }: { clientId: string | null }) {
  const { user } = useAuth()
  const { data: directory, error } = useUserDirectoryQuery()
  // Solo quien puede tomar trabajo; el directorio también trae cuentas suspendidas o sin confirmar.
  const users = useMemo(() => (directory ?? []).filter((item) => item.active), [directory])
  const [owner, setOwner] = useState<string | null>(null)
  // Por defecto, quien captura el prospecto (si puede atender citas).
  const selectedOwner = owner ?? (users.some((item) => item.id === user?.id) ? (user?.id ?? null) : null)

  return (
    <Step number={2} title="Levantamiento">
      <Group title="Cuándo">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="surveyDate" type="date">
            <Label>Fecha</Label>
            <Input />
          </TextField>
          <TextField name="surveyTime" type="time">
            <Label>Hora</Label>
            <Input />
          </TextField>
        </div>
      </Group>

      <Group title="Quién va">
        <OptionSelect
          isDisabled={Boolean(error)}
          label="Responsable del levantamiento"
          name="surveyOwner"
          options={users.map((item) => ({ id: item.id, label: item.name }))}
          placeholder="Elige a la persona que irá"
          value={selectedOwner}
          onChange={setOwner}
        />
        {error ? <FormMessage message={error.message ?? 'No se pudo cargar a los usuarios.'} status="danger" /> : <Description>Al guardar se avisará si ya tiene una cita a esa hora.</Description>}
      </Group>

      <Group title="Dónde">
        <SurveyPlace key={clientId ?? 'none'} clientId={clientId} />
      </Group>

      <Group title="Con quién">
        <SurveyContact key={clientId ?? 'none'} clientId={clientId} />
      </Group>
    </Step>
  )
}
