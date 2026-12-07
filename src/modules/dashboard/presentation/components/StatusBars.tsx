import { Card, ProgressBar } from '@heroui/react'
import type { PreviewStatus } from '../../domain/preview'

export function StatusBars({ statuses }: { statuses: PreviewStatus[] }) {
  const max = Math.max(...statuses.map((status) => status.count), 1)
  return (
    <Card>
      <Card.Header>
        <Card.Title>Proyectos por estatus</Card.Title>
      </Card.Header>
      <Card.Content className="gap-3">
        {statuses.map((status) => (
          <ProgressBar key={status.name} aria-label={status.name} maxValue={max} value={status.count}>
            <div className="flex justify-between text-sm">
              <span>{status.name}</span>
              <ProgressBar.Output>{status.count}</ProgressBar.Output>
            </div>
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
        ))}
      </Card.Content>
    </Card>
  )
}
