import { Card } from '@heroui/react'
import { statusTone } from '../../../projects'
import type { PreviewStatus } from '../../domain/preview'

/** Barras por estatus con el color del estatus; llenan el alto de la tarjeta. Los números son de ejemplo. */
export function StatusBars({ statuses }: { statuses: PreviewStatus[] }) {
  const max = Math.max(...statuses.map((status) => status.count), 1)
  return (
    <Card className="h-full">
      <Card.Header>
        <Card.Title>Proyectos por estatus</Card.Title>
      </Card.Header>
      <Card.Content className="flex-1 justify-between gap-3">
        {statuses.map((status) => (
          <div key={status.code} className="flex flex-1 flex-col justify-center gap-1">
            <div className="flex justify-between text-sm">
              <span>{status.name}</span>
              <span className="tabular-nums">{status.count}</span>
            </div>
            <div
              aria-label={status.name}
              aria-valuemax={max}
              aria-valuemin={0}
              aria-valuenow={status.count}
              className="h-2.5 w-full overflow-hidden rounded-full bg-default"
              role="progressbar"
            >
              <div className={`h-full rounded-full ${statusTone(status.code).fill}`} style={{ width: `${(status.count / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </Card.Content>
    </Card>
  )
}
