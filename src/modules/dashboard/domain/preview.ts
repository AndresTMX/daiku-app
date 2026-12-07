/**
 * Datos de ejemplo del tablero. Son una maqueta: no hay proyectos ni citas en la BD todavía. Deben ser genéricos
 * (el repo es público) y se reemplazan por una RPC agregada cuando exista el módulo de proyectos.
 */
export interface PreviewStat {
  id: string
  title: string
  subtitle?: string
  value: string
  detail: string
  /** Últimos meses, para la mini gráfica; se normaliza al máximo. */
  trend: number[]
}

export const PREVIEW_STATS: PreviewStat[] = [
  { id: 'prospects', title: 'Prospecciones del mes', value: '24', detail: '▲ 4 vs mes anterior', trend: [12, 15, 14, 18, 17, 20, 24] },
  { id: 'stale', title: 'Sin actualizar', subtitle: 'desde su ingreso', value: '7', detail: '3 con más de 15 días', trend: [3, 4, 2, 5, 6, 5, 7] },
  { id: 'invoiced', title: 'Facturado del mes', value: '$ ---,---', detail: '9 facturas emitidas', trend: [5, 7, 6, 9, 11, 8, 9] },
]

export interface PreviewStatus {
  name: string
  count: number
}

/** Los nombres de estatus son ilustrativos: se validan con el negocio al modelar los proyectos. */
export const PREVIEW_STATUSES: PreviewStatus[] = [
  { name: 'Prospecto', count: 24 },
  { name: 'Cotizado', count: 15 },
  { name: 'Aceptado', count: 9 },
  { name: 'En proceso', count: 6 },
  { name: 'Facturado', count: 5 },
]

export interface PreviewAppointment {
  time: string
  title: string
  place: string
  owner: string
}

export const PREVIEW_AGENDA: PreviewAppointment[] = [
  { time: '09:30', title: 'Levantamiento', place: 'Cliente A · Colonia Centro', owner: 'Luis' },
  { time: '12:00', title: 'Levantamiento', place: 'Cliente B · Colonia Norte', owner: 'Marta' },
]

export interface PreviewStalled {
  project: string
  client: string
  status: string
  lastChange: string
  days: number
}

export const PREVIEW_STALLED: PreviewStalled[] = [
  { project: 'Cocina Norte', client: 'Cliente A', status: 'Cotizado', lastChange: 'hace 21 días', days: 21 },
  { project: 'Closet Sur', client: 'Cliente B', status: 'Prospecto', lastChange: 'hace 16 días', days: 16 },
]

/** Días sin movimiento a partir de los cuales una fila se marca como atrasada. */
export const STALLED_THRESHOLD_DAYS = 15
