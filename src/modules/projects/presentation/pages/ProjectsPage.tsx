import { Button, Card, Chip } from '@heroui/react'
import { useNavigate } from 'react-router'
import { useCan } from '../../../../core/auth/useCan'
import { NEW_PROSPECT_PATH } from '../../../prospects'
import { ProjectsList } from '../containers/ProjectsList'

/** Misma estructura que el inicio: encabezado con aviso de vista previa y acción, y el contenido en una tarjeta. */
export function ProjectsPage() {
  const navigate = useNavigate()
  const canCreateProspect = useCan('projects', 'manage')

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Proyectos</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Chip size="sm" variant="soft">
              Vista previa
            </Chip>
            <span>Monto cotizado, anticipo y avance son de ejemplo; el resto de las columnas son datos reales.</span>
          </div>
        </div>
        {canCreateProspect && <Button onPress={() => void navigate(NEW_PROSPECT_PATH)}>+ Nuevo prospecto</Button>}
      </header>

      <Card>
        <Card.Header>
          <Card.Title>Listado</Card.Title>
          <Card.Description>Del prospecto al cierre, ordenados por su último movimiento. Solo ves los de tus sucursales.</Card.Description>
        </Card.Header>
        <Card.Content>
          <ProjectsList />
        </Card.Content>
      </Card>
    </section>
  )
}
