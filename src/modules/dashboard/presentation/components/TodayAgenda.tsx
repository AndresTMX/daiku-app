import { Card } from '@heroui/react'
import type { PreviewAppointment } from '../../domain/preview'

export function TodayAgenda({ appointments }: { appointments: PreviewAppointment[] }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Agenda de hoy</Card.Title>
      </Card.Header>
      <Card.Content>
        <ul className="flex flex-col gap-3">
          {appointments.map((item) => (
            <li key={item.time} className="flex gap-3">
              <span className="font-mono text-sm text-muted">{item.time}</span>
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-muted">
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
