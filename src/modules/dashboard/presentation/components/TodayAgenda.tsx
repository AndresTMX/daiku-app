import { Card } from '@heroui/react'
import type { PreviewAppointment } from '../../domain/preview'

/** Agenda del día: cada cita ocupa una franja y la lista llena el alto de la tarjeta. Los datos son de ejemplo. */
export function TodayAgenda({ appointments }: { appointments: PreviewAppointment[] }) {
  return (
    <Card className="h-full">
      <Card.Header>
        <Card.Title>Agenda de hoy</Card.Title>
      </Card.Header>
      <Card.Content className="flex-1">
        <ul className="flex h-full flex-col gap-2">
          {appointments.map((item) => (
            <li key={item.time} className="flex flex-1 items-center gap-3 rounded-lg border-l-4 border-accent bg-default/40 px-3 py-2">
              <span className="font-mono text-sm tabular-nums text-muted">{item.time}</span>
              <div className="min-w-0">
                <p className="truncate font-medium">{item.title}</p>
                <p className="truncate text-sm text-muted">
                  {item.place} · {item.owner}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card.Content>
    </Card>
  )
}
