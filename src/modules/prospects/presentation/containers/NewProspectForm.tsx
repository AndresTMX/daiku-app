import { Button, Form } from '@heroui/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { Client } from '../../../clients'
import { Step } from '../components/Step'
import { ClientStep, type ClientMode } from './ClientStep'
import { ProjectStep } from './ProjectStep'
import { SurveyStep } from './SurveyStep'

/**
 * Alta de prospecto. Hoy leen datos reales el cliente existente, sus domicilios y contactos, los usuarios y las
 * sucursales; nada se guarda hasta que se modelen los proyectos, y por eso «Crear prospecto» queda deshabilitado.
 */
export function NewProspectForm() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<ClientMode>('existing')
  const [client, setClient] = useState<Client | null>(null)

  return (
    <Form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
      <ClientStep client={client} mode={mode} onClientChange={setClient} onModeChange={setMode} />
      <SurveyStep clientId={mode === 'existing' ? (client?.id ?? null) : null} />
      <ProjectStep />

      <Step number={4} title="Archivos">
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted">
          Fotos, medidas y planos: la carga de archivos llegará con el módulo de proyectos.
        </div>
      </Step>

      <div className="flex flex-col items-end gap-2">
        <div className="flex gap-2">
          <Button variant="secondary" onPress={() => void navigate('/')}>
            Cancelar
          </Button>
          <Button isDisabled type="submit">
            Crear prospecto
          </Button>
        </div>
        <p className="text-sm text-muted">Vista previa: el guardado se habilita cuando exista el módulo de proyectos.</p>
      </div>
    </Form>
  )
}
