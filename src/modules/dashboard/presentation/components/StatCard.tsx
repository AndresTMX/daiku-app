import { Card } from '@heroui/react'
import type { PreviewStat } from '../../domain/preview'

const BARS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█']

/** Mini gráfica con caracteres de bloque; es decorativa, el dato está en el valor y el detalle. */
const sparkline = (trend: number[]) => {
  const max = Math.max(...trend, 1)
  return trend.map((value) => BARS[Math.min(BARS.length - 1, Math.round((value / max) * (BARS.length - 1)))]).join('')
}

export function StatCard({ stat }: { stat: PreviewStat }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title className="text-sm uppercase tracking-wide text-muted">{stat.title}</Card.Title>
        {stat.subtitle && <Card.Description>{stat.subtitle}</Card.Description>}
      </Card.Header>
      <Card.Content className="gap-1">
        <p className="text-4xl font-semibold">{stat.value}</p>
        <p className="text-sm text-muted">{stat.detail}</p>
        <p aria-hidden className="mt-1 font-mono text-lg tracking-widest text-accent">
          {sparkline(stat.trend)}
        </p>
      </Card.Content>
    </Card>
  )
}
