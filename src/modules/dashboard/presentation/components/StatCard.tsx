import { Card } from '@heroui/react'
import type { PreviewStat } from '../../domain/preview'

/** Mini gráfica de barras que ocupa el ancho de la tarjeta; es decorativa, el dato está en el valor y el detalle. */
function Trend({ trend }: { trend: number[] }) {
  const max = Math.max(...trend, 1)
  return (
    <div aria-hidden className="mt-auto flex h-16 items-end gap-1.5 pt-3">
      {trend.map((value, index) => (
        <div
          key={index}
          className={`flex-1 rounded-t ${index === trend.length - 1 ? 'bg-accent' : 'bg-accent/35'}`}
          style={{ height: `${Math.max(8, (value / max) * 100)}%` }}
        />
      ))}
    </div>
  )
}

export function StatCard({ stat }: { stat: PreviewStat }) {
  return (
    <Card className="h-full">
      <Card.Header>
        <Card.Title className="text-sm uppercase tracking-wide text-muted">{stat.title}</Card.Title>
        {stat.subtitle && <Card.Description>{stat.subtitle}</Card.Description>}
      </Card.Header>
      <Card.Content className="flex-1 gap-1">
        <p className="text-4xl font-semibold">{stat.value}</p>
        <p className="text-sm text-muted">{stat.detail}</p>
        <Trend trend={stat.trend} />
      </Card.Content>
    </Card>
  )
}
