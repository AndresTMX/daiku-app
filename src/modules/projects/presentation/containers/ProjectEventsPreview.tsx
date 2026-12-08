import { Button, Chip, Dropdown, Label } from '@heroui/react'
import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router'
import { IconClock, IconMapPin, IconMoreActions, IconPlus, IconUsers } from '../../../../shared/icons'
import {
  EVENT_KIND_LABELS,
  EVENT_STATUS_LABELS,
  filterEventsByKind,
  formatDuration,
  PREVIEW_EVENTS,
  splitEvents,
  type PreviewEvent,
  type PreviewEventKind,
} from '../../domain/projectEventsPreview'
import { formatDateTime, type Project } from '../../domain/project'
import { PreviewNotice } from '../components/PreviewNotice'

const KINDS = Object.keys(EVENT_KIND_LABELS) as PreviewEventKind[]
const STATUS_COLOR = { scheduled: 'accent', done: 'success', cancelled: 'default' } as const

function EventActions({ title }: { title: string }) {
  return (
    <Dropdown>
      <Button isIconOnly aria-label={`Acciones del evento ${title}`} size="sm" variant="ghost">
        <IconMoreActions className="size-5" />
      </Button>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu aria-label={`Acciones del evento ${title}`} disabledKeys={['edit', 'reschedule', 'cancel']}>
          {[
            ['edit', 'Editar'],
            ['reschedule', 'Reprogramar'],
            ['cancel', 'Cancelar evento'],
          ].map(([id, label]) => (
            <Dropdown.Item key={id} id={id} textValue={label} variant={id === 'cancel' ? 'danger' : undefined}>
              <Label>{label}</Label>
              <span className="ms-auto ps-4 text-xs text-muted">Próximamente</span>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

function EventItem({ event, timezone }: { event: PreviewEvent; timezone: string }) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-separator p-4" data-testid="event-preview">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Chip size="sm" variant="secondary">{EVENT_KIND_LABELS[event.kind]}</Chip>
          <span className="font-medium">{event.title}</span>
        </div>
        <div className="flex items-center gap-1">
          <Chip color={STATUS_COLOR[event.status]} size="sm" variant="soft">{EVENT_STATUS_LABELS[event.status]}</Chip>
          <EventActions title={event.title} />
        </div>
      </div>
      <dl className="grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <IconClock aria-hidden className="size-4 shrink-0" />
          <dt className="sr-only">Cuándo</dt>
          <dd>{formatDateTime(event.startsAt, timezone)} · {formatDuration(event.minutes)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <IconMapPin aria-hidden className="size-4 shrink-0" />
          <dt className="sr-only">Dónde</dt>
          <dd>{event.place}</dd>
        </div>
        <div className="flex items-center gap-2 sm:col-span-2">
          <IconUsers aria-hidden className="size-4 shrink-0" />
          <dt className="sr-only">Participantes</dt>
          <dd>{event.attendees.join(', ')}</dd>
        </div>
      </dl>
      {event.notes && <p className="text-sm">{event.notes}</p>}
    </li>
  )
}

function EventGroup({ title, events, timezone, emptyText }: { title: string; events: PreviewEvent[]; timezone: string; emptyText: string }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">{title}</h3>
      {events.length === 0 ? (
        <p className="text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <EventItem key={event.id} event={event} timezone={timezone} />
          ))}
        </ul>
      )}
    </section>
  )
}

/** Maqueta de eventos del proyecto: reuniones, visitas, llamadas, entregas. Solo filtra por tipo en el cliente. */
export function ProjectEventsPreview() {
  const project = useOutletContext<Project>()
  const [kind, setKind] = useState<PreviewEventKind | null>(null)
  const [now] = useState(() => Date.now())
  const { upcoming, past } = useMemo(() => splitEvents(filterEventsByKind(PREVIEW_EVENTS, kind), now), [kind, now])

  return (
    <div className="flex flex-col gap-4">
      <PreviewNotice>
        Vista previa conceptual: aquí se agendarán las reuniones, visitas, llamadas y entregas del proyecto. Los eventos son de ejemplo y no se guardan.
      </PreviewNotice>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-label="Filtrar por tipo de evento" className="flex flex-wrap gap-2" role="group">
          <Button aria-pressed={kind === null} size="sm" variant={kind === null ? 'secondary' : 'ghost'} onPress={() => setKind(null)}>
            Todos
          </Button>
          {KINDS.map((value) => (
            <Button key={value} aria-pressed={kind === value} size="sm" variant={kind === value ? 'secondary' : 'ghost'} onPress={() => setKind(value)}>
              {EVENT_KIND_LABELS[value]}
            </Button>
          ))}
        </div>
        <Button isDisabled size="sm" variant="secondary">
          <IconPlus className="size-4" />
          Nuevo evento (Próximamente)
        </Button>
      </div>
      <EventGroup emptyText="No hay eventos próximos de este tipo." events={upcoming} timezone={project.timezone} title="Próximos" />
      <EventGroup emptyText="No hay eventos pasados de este tipo." events={past} timezone={project.timezone} title="Pasados" />
    </div>
  )
}
