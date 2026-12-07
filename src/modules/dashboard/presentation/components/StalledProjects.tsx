import { Card, Chip, Table } from '@heroui/react'
import { STALLED_THRESHOLD_DAYS, type PreviewStalled } from '../../domain/preview'

export function StalledProjects({ projects }: { projects: PreviewStalled[] }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Proyectos sin movimiento</Card.Title>
        <Card.Description>Días desde el último cambio de estatus.</Card.Description>
      </Card.Header>
      <Card.Content>
        <Table>
          <Table.ScrollContainer>
            <Table.Content aria-label="Proyectos sin movimiento" className="min-w-[520px]">
              <Table.Header>
                <Table.Column isRowHeader>Proyecto</Table.Column>
                <Table.Column>Cliente</Table.Column>
                <Table.Column>Estatus</Table.Column>
                <Table.Column>Último cambio</Table.Column>
                <Table.Column>Días</Table.Column>
              </Table.Header>
              <Table.Body>
                {projects.map((item) => (
                  <Table.Row key={item.project} id={item.project}>
                    <Table.Cell>{item.project}</Table.Cell>
                    <Table.Cell>{item.client}</Table.Cell>
                    <Table.Cell>{item.status}</Table.Cell>
                    <Table.Cell>{item.lastChange}</Table.Cell>
                    <Table.Cell>
                      <Chip color={item.days > STALLED_THRESHOLD_DAYS ? 'warning' : 'default'} size="sm" variant="soft">
                        {item.days}
                      </Chip>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      </Card.Content>
    </Card>
  )
}
