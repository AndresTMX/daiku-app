import { Card } from '@heroui/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

interface ProjectsCardProps {
  /** Destino de «Ver todos». */
  allPath: string
  children: ReactNode
}

/** Tarjeta del tablero que envuelve el listado real de proyectos. */
export function ProjectsCard({ allPath, children }: ProjectsCardProps) {
  return (
    <Card>
      <Card.Header className="flex-row items-start justify-between gap-3">
        <div>
          <Card.Title>Proyectos</Card.Title>
          <Card.Description>Datos reales: por defecto, los que llevan tiempo sin movimiento.</Card.Description>
        </div>
        <Link className="shrink-0 text-sm text-accent underline-offset-2 hover:underline" to={allPath}>
          Ver todos
        </Link>
      </Card.Header>
      <Card.Content>{children}</Card.Content>
    </Card>
  )
}
