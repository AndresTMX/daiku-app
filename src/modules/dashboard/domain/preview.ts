/**
 * Datos de ejemplo del tablero (indicadores, estatus y agenda). Son una maqueta: aún no hay RPC agregadas. Deben ser genéricos
 * (el repo es público). La tarjeta «Proyectos» ya es real: usa el listado del módulo `projects`.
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
  /** Código real del estatus (`project_statuses.code`): de él sale el color. */
  code: string
  name: string
  count: number
}

/** Cantidades de ejemplo sobre los estatus reales del catálogo. */
export const PREVIEW_STATUSES: PreviewStatus[] = [
  { code: 'new', name: 'Nuevo', count: 12 },
  { code: 'visit_scheduled', name: 'Visita agendada', count: 9 },
  { code: 'visited', name: 'Visitado', count: 7 },
  { code: 'quoted', name: 'Cotizado', count: 15 },
  { code: 'accepted', name: 'Aceptado', count: 9 },
  { code: 'in_progress', name: 'En proceso', count: 6 },
  { code: 'completed', name: 'Terminado', count: 5 },
]

export interface PreviewAppointment {
  time: string
  title: string
  place: string
  owner: string
}

export const PREVIEW_AGENDA: PreviewAppointment[] = [
  { time: '09:30', title: 'Levantamiento', place: 'Cliente A · Colonia Centro', owner: 'Luis' },
  { time: '11:00', title: 'Reunión de propuesta', place: 'Cliente C · Oficina', owner: 'Ana' },
  { time: '12:00', title: 'Levantamiento', place: 'Cliente B · Colonia Norte', owner: 'Marta' },
  { time: '16:30', title: 'Entrega de muebles', place: 'Cliente D · Residencial Sur', owner: 'Luis' },
]
