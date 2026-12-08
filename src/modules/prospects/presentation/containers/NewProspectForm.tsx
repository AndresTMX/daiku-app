import { Button, Form } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { useNavigate } from 'react-router'
import { FormMessage } from '../../../../shared/components/FormMessage'
import type { Client } from '../../../clients'
import { projectPath } from '../../../projects'
import { useCreateProspectMutation } from '../../application/prospectsAPI'
import { parseProspectForm, type ProspectErrors } from '../../domain/prospect'
import { ClientStep, type ClientMode } from './ClientStep'
import { ProjectStep } from './ProjectStep'
import { SurveyStep } from './SurveyStep'

/**
 * Alta de prospecto: crea el cliente (si es nuevo), su domicilio, el proyecto y el levantamiento en una sola llamada
 * (`create_prospect`) y lleva a la página del proyecto. Los archivos se suben después, ya dentro del proyecto.
 */
export function NewProspectForm() {
  const navigate = useNavigate()
  const [createProspect, { isLoading }] = useCreateProspectMutation()
  const [mode, setMode] = useState<ClientMode>('existing')
  const [client, setClient] = useState<Client | null>(null)
  const [errors, setErrors] = useState<ProspectErrors>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values: Record<string, string> = {}
    for (const [key, value] of new FormData(event.currentTarget)) if (typeof value === 'string') values[key] = value
    const parsed = parseProspectForm(values, { mode, clientId: client?.id ?? null })
    if (!parsed.ok) {
      setErrors(parsed.errors)
      setError('Revisa los campos marcados.')
      return
    }
    setErrors({})
    setError(null)
    const result = await createProspect(parsed.payload)
    if (result.error) setError(result.error.message ?? 'No se pudo crear el prospecto.')
    else void navigate(projectPath(result.data))
  }

  return (
    <Form className="flex flex-col gap-6" validationErrors={errors} onSubmit={onSubmit}>
      <ClientStep client={client} error={errors.client} mode={mode} onClientChange={setClient} onModeChange={setMode} />
      <SurveyStep clientId={mode === 'existing' ? (client?.id ?? null) : null} />
      <ProjectStep />

      <div className="flex flex-col items-end gap-2">
        {error && <FormMessage message={error} status="danger" />}
        <div className="flex gap-2">
          <Button variant="secondary" onPress={() => void navigate('/')}>
            Cancelar
          </Button>
          <Button isPending={isLoading} type="submit">
            Crear prospecto
          </Button>
        </div>
        <p className="text-sm text-muted">Los archivos (fotos, medidas y planos) se cargarán desde el proyecto, una vez creado.</p>
      </div>
    </Form>
  )
}
