/**
 * Eventos conceptuales del proyecto (reuniones, visitas, llamadas, entregas). Datos de ejemplo fijos: no vienen de la BD
 * ni se guardan. Cuando exista el módulo de eventos, `project_visits` pasará a ser un tipo de evento más.
 */
export type PreviewEventKind = 'meeting' | 'visit' | 'call' | 'delivery' | 'installation'
export type PreviewEventStatus = 'scheduled' | 'done' | 'cancelled'

export interface PreviewEvent {
  id: string
  kind: PreviewEventKind
  title: string
  /** Instante ISO; se muestra en la zona horaria de la sucursal. */
  startsAt: string
  minutes: number
  place: string
  attendees: string[]
  status: PreviewEventStatus
  notes?: string
}

export const EVENT_KIND_LABELS: Record<PreviewEventKind, string> = {
  meeting: 'Reunión',
  visit: 'Visita',
  call: 'Llamada',
  delivery: 'Entrega',
  installation: 'Instalación',
}

export const EVENT_STATUS_LABELS: Record<PreviewEventStatus, string> = {
  scheduled: 'Programado',
  done: 'Realizado',
  cancelled: 'Cancelado',
}

export const PREVIEW_EVENTS: PreviewEvent[] = [
  { id: 'ev-1', kind: 'meeting', title: 'Presentación de la propuesta', startsAt: '2027-01-12T16:00:00Z', minutes: 60, place: 'Oficina del cliente', attendees: ['Responsable del proyecto', 'Cliente', 'Diseño'], status: 'scheduled', notes: 'Llevar render de la cocina y la cotización preliminar.' },
  { id: 'ev-2', kind: 'visit', title: 'Visita de medición final', startsAt: '2027-01-08T17:00:00Z', minutes: 90, place: 'Domicilio de la obra', attendees: ['Responsable del proyecto', 'Contacto en sitio'], status: 'scheduled' },
  { id: 'ev-3', kind: 'call', title: 'Seguimiento de acabados', startsAt: '2027-01-06T19:30:00Z', minutes: 20, place: 'Teléfono', attendees: ['Responsable del proyecto', 'Cliente'], status: 'scheduled' },
  { id: 'ev-4', kind: 'meeting', title: 'Reunión de arranque', startsAt: '2026-12-02T16:00:00Z', minutes: 45, place: 'Sucursal', attendees: ['Responsable del proyecto', 'Cliente', 'Producción'], status: 'done', notes: 'Se acordó fecha tentativa de instalación y anticipo del 50 %.' },
  { id: 'ev-5', kind: 'visit', title: 'Levantamiento inicial', startsAt: '2026-11-24T17:00:00Z', minutes: 60, place: 'Domicilio de la obra', attendees: ['Responsable del proyecto', 'Contacto en sitio'], status: 'done' },
  { id: 'ev-6', kind: 'visit', title: 'Visita reagendada', startsAt: '2026-11-20T17:00:00Z', minutes: 60, place: 'Domicilio de la obra', attendees: ['Responsable del proyecto'], status: 'cancelled', notes: 'El cliente pidió moverla.' },
]

/** Próximos (el más cercano primero) y pasados (el más reciente primero), respecto a `now`. */
export function splitEvents(events: PreviewEvent[], now: number): { upcoming: PreviewEvent[]; past: PreviewEvent[] } {
  const time = (event: PreviewEvent) => new Date(event.startsAt).getTime()
  const isUpcoming = (event: PreviewEvent) => event.status === 'scheduled' && time(event) >= now
  return {
    upcoming: events.filter(isUpcoming).sort((a, b) => time(a) - time(b)),
    past: events.filter((event) => !isUpcoming(event)).sort((a, b) => time(b) - time(a)),
  }
}

/** Filtra por tipo; `null` deja pasar todos. */
export const filterEventsByKind = (events: PreviewEvent[], kind: PreviewEventKind | null): PreviewEvent[] =>
  kind === null ? events : events.filter((event) => event.kind === kind)

/** «60 min», «1 h», «1 h 30 min». */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
