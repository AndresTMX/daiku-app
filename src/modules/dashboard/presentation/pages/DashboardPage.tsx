import { Button, Chip } from '@heroui/react'
import { useNavigate } from 'react-router'
import { useCan } from '../../../../core/auth/useCan'
import { ProjectsList, PROJECTS_PATH } from '../../../projects'
import { NEW_PROSPECT_PATH } from '../../../prospects'
import { PREVIEW_AGENDA, PREVIEW_STATS, PREVIEW_STATUSES } from '../../domain/preview'
import { ProjectsCard } from '../components/ProjectsCard'
import { StatCard } from '../components/StatCard'
import { StatusBars } from '../components/StatusBars'
import { TodayAgenda } from '../components/TodayAgenda'

/**
 * Tablero de inicio. «Nuevo prospecto» y la tarjeta «Proyectos» son reales; los indicadores, el avance por estatus
 * y la agenda son una maqueta con datos de ejemplo.
 */
export function DashboardPage() {
  const navigate = useNavigate()
  const canCreateProspect = useCan('projects', 'manage')

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Inicio</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Chip size="sm" variant="soft">
              Vista previa
            </Chip>
            <span>Los indicadores, el avance por estatus y la agenda son de ejemplo; la tarjeta Proyectos muestra datos reales.</span>
          </div>
        </div>
        {canCreateProspect && <Button onPress={() => void navigate(NEW_PROSPECT_PATH)}>+ Nuevo prospecto</Button>}
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {PREVIEW_STATS.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <StatusBars statuses={PREVIEW_STATUSES} />
        <TodayAgenda appointments={PREVIEW_AGENDA} />
      </div>
      <ProjectsCard allPath={PROJECTS_PATH}>
        <ProjectsList compact defaultStaleOnly />
      </ProjectsCard>
    </section>
  )
}
