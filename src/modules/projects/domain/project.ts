export const PROJECTS_PATH = '/ventas/proyectos'
export const projectPath = (projectId: string, section = '') => `${PROJECTS_PATH}/${projectId}${section ? `/${section}` : ''}`

export const PROJECT_STAGES = ['prospect', 'active', 'closed', 'lost'] as const
export type ProjectStage = (typeof PROJECT_STAGES)[number]

export const STAGE_LABELS: Record<ProjectStage, string> = {
  prospect: 'Prospecto',
  active: 'Proyecto activo',
  closed: 'Cerrado',
  lost: 'Perdido',
}

export const isProjectStage = (value: string): value is ProjectStage => (PROJECT_STAGES as readonly string[]).includes(value)

export interface Project {
  id: string
  name: string
  description: string | null
  branchId: string
  branchName: string
  /** Zona horaria de la sucursal: las visitas se muestran en su hora local. */
  timezone: string
  clientId: string
  clientName: string
  addressId: string | null
  statusCode: string
  statusName: string
  stage: ProjectStage
  statusChangedAt: string
  responsibleId: string | null
  createdAt: string
}

export interface ProjectStatus {
  code: string
  name: string
  stage: ProjectStage
}

export interface StatusHistoryEntry {
  id: string
  fromCode: string | null
  toCode: string
  reason: string | null
  changedBy: string | null
  changedAt: string
}

export type VisitStatus = 'scheduled' | 'done' | 'cancelled'

export interface ProjectVisit {
  id: string
  startsAt: string
  endsAt: string
  responsibleId: string | null
  addressId: string | null
  contactId: string | null
  status: VisitStatus
  notes: string | null
}

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = {
  scheduled: 'Agendada',
  done: 'Realizada',
  cancelled: 'Cancelada',
}

export interface ProjectSection {
  /** Segmento de la ruta hija; vacío para la sección de entrada. */
  path: string
  label: string
  /** Sin datos reales todavía: se muestra como vista previa. */
  preview: boolean
}

/**
 * Secciones del proyecto, en el orden del proceso. Función pura: qué se ve depende solo del proyecto, así que se prueba
 * sin React. Hoy todas se muestran; Eventos, Cotización y Archivos son maquetas hasta que existan esos módulos.
 */
export function getProjectSections(_project: Pick<Project, 'stage'>): ProjectSection[] {
  return [
    { path: '', label: 'Resumen', preview: false },
    { path: 'levantamientos', label: 'Levantamientos', preview: false },
    { path: 'eventos', label: 'Eventos', preview: true },
    { path: 'cotizacion', label: 'Cotización', preview: true },
    { path: 'archivos', label: 'Archivos', preview: true },
    { path: 'historial', label: 'Historial', preview: false },
  ]
}

/** Fecha y hora legibles en la zona horaria de la sucursal. */
export function formatDateTime(iso: string, timezone: string): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: timezone }).format(new Date(iso))
}

/** Días completos desde un instante; para «sin movimiento». */
export const daysSince = (iso: string, now: number = Date.now()): number => Math.max(0, Math.floor((now - new Date(iso).getTime()) / 86_400_000))
