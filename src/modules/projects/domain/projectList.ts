import { isProjectStage, type ProjectStage } from './project'

/** Tamaño de página del listado. La BD limita a 100; el scroll infinito pide la siguiente con el cursor. */
export const PROJECTS_PAGE_SIZE = 50

export interface ProjectListItem {
  id: string
  name: string
  clientId: string
  clientName: string
  branchId: string
  branchName: string
  statusCode: string
  statusName: string
  stage: ProjectStage
  statusChangedAt: string
  /** Sin movimiento según el umbral de su estatus (lo decide la BD). */
  stale: boolean
  responsibleId: string | null
  /** Próxima visita agendada, o `null`. */
  nextVisitAt: string | null
  addressSummary: string | null
}

/** Orden del listado: último movimiento (más reciente primero) o próxima visita (la más cercana primero, sin visita al final). */
export type ProjectsOrder = 'changed' | 'next_visit'

/** Posición del último proyecto cargado: `(clave de orden, id)`; la BD exige ambas partes. La clave es `status_changed_at`, o la próxima visita (`infinity` si no tiene). */
export interface ProjectsCursor {
  key: string
  id: string
}

export interface ProjectsPage {
  items: ProjectListItem[]
  /** `null` cuando no hay más páginas. */
  nextCursor: ProjectsCursor | null
  /** Coincidencias totales; solo viene en la primera página (`null` en las siguientes). */
  total: number | null
}

export interface ProjectsFilters {
  search: string
  stage: ProjectStage | null
  staleOnly: boolean
  order: ProjectsOrder
}

/** Fila de `search_projects` tal como la devuelve la BD (los tipos generados no marcan los `null`). */
export interface ProjectListRow {
  id: string
  name: string
  client_id: string
  client_name: string
  branch_id: string
  branch_name: string
  status_code: string
  status_name: string
  stage: string
  status_changed_at: string
  stale: boolean
  responsible_id: string | null
  next_visit_at: string | null
  address_summary: string | null
}

/** `null` si la etapa no es una conocida: mejor omitir la fila que mostrar una etapa inventada. */
export function toProjectListItem(row: ProjectListRow): ProjectListItem | null {
  if (!isProjectStage(row.stage)) return null
  return {
    id: row.id,
    name: row.name,
    clientId: row.client_id,
    clientName: row.client_name,
    branchId: row.branch_id,
    branchName: row.branch_name,
    statusCode: row.status_code,
    statusName: row.status_name,
    stage: row.stage,
    statusChangedAt: row.status_changed_at,
    stale: row.stale,
    responsibleId: row.responsible_id,
    nextVisitAt: row.next_visit_at,
    addressSummary: row.address_summary?.trim() || null,
  }
}

/**
 * La BD devuelve `limit + 1` filas: la extra solo avisa que hay más. Se muestran `limit` y el cursor apunta a la
 * última fila mostrada (no a la extra). El cursor se calcula sobre las filas crudas, antes de descartar las de
 * etapa desconocida, para no perder la posición.
 */
export function toProjectsPage(rows: ProjectListRow[], limit: number, total: number | null = null, order: ProjectsOrder = 'changed'): ProjectsPage {
  const shown = rows.slice(0, limit)
  const last = shown[shown.length - 1]
  return {
    items: shown.flatMap((row) => toProjectListItem(row) ?? []),
    nextCursor: rows.length > limit && last ? { key: order === 'next_visit' ? (last.next_visit_at ?? 'infinity') : last.status_changed_at, id: last.id } : null,
    total,
  }
}

/** «hoy», «hace 1 día», «hace N días». */
export function daysAgoLabel(days: number): string {
  if (days <= 0) return 'hoy'
  return `hace ${days} ${days === 1 ? 'día' : 'días'}`
}

export interface PreviewFigures {
  /** Monto cotizado de ejemplo, en pesos. */
  quoted: number
  /** Anticipo de ejemplo, en pesos. */
  advance: number
  /** Avance de ejemplo, 0 a 100 en pasos de 5. */
  progress: number
}

/**
 * Valores de EJEMPLO para las columnas conceptuales del listado. Son determinísticos a partir del id (FNV-1a), para
 * que no cambien entre renders, y no representan ningún dato real: la cotización y el avance aún no existen.
 */
export function previewFigures(projectId: string): PreviewFigures {
  let hash = 0x811c9dc5
  for (let index = 0; index < projectId.length; index += 1) {
    hash ^= projectId.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  const quoted = 20_000 + (hash % 480) * 1_000
  const advancePercent = [30, 40, 50][(hash >>> 9) % 3] ?? 30
  return {
    quoted,
    advance: Math.round((quoted * advancePercent) / 100),
    progress: ((hash >>> 12) % 21) * 5,
  }
}

export const formatMoney = (amount: number): string =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(amount)

/** Enlace de búsqueda de Google Maps para un domicilio; `null` si no hay domicilio. */
export function mapsSearchUrl(address: string | null | undefined): string | null {
  const query = address?.trim()
  if (!query) return null
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
