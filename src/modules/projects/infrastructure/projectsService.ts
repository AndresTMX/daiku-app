import type { PostgrestError } from '@supabase/supabase-js'
import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import { PROJECTS_PAGE_SIZE, toProjectsPage, type ProjectListRow, type ProjectsCursor, type ProjectsFilters, type ProjectsPage } from '../domain/projectList'
import { isProjectStage, type Project, type ProjectStatus, type ProjectVisit, type StatusHistoryEntry, type VisitStatus } from '../domain/project'

type Result<T> = { data: T } | { error: ApiError }

const fail = (error: PostgrestError): { error: ApiError } => ({
  error: { message: error.code === '42501' ? 'No tienes permiso para esta acción.' : error.message, code: error.code },
})

export async function getProject(projectId: string): Promise<Result<Project>> {
  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, name, description, branch_id, client_id, address_id, status_code, status_changed_at, responsible_id, created_at, branches(name, timezone), clients(name), project_statuses(name, stage)',
    )
    .eq('id', projectId)
    .maybeSingle()
  if (error) return fail(error)
  // RLS oculta lo que no se puede ver: «no existe» y «sin acceso» se ven igual, a propósito.
  if (!data || !data.branches || !data.clients || !data.project_statuses || !isProjectStage(data.project_statuses.stage)) {
    return { error: { message: 'No existe el proyecto o no tienes acceso a él.', code: 'not_found' } }
  }
  return {
    data: {
      id: data.id,
      name: data.name,
      description: data.description,
      branchId: data.branch_id,
      branchName: data.branches.name,
      timezone: data.branches.timezone,
      clientId: data.client_id,
      clientName: data.clients.name,
      addressId: data.address_id,
      statusCode: data.status_code,
      statusName: data.project_statuses.name,
      stage: data.project_statuses.stage,
      statusChangedAt: data.status_changed_at,
      responsibleId: data.responsible_id,
      createdAt: data.created_at,
    },
  }
}

export async function listProjectStatuses(): Promise<Result<ProjectStatus[]>> {
  const { data, error } = await supabase.from('project_statuses').select('code, name, stage').order('sort_order')
  if (error) return fail(error)
  return { data: data.flatMap((row) => (isProjectStage(row.stage) ? [{ code: row.code, name: row.name, stage: row.stage }] : [])) }
}

export async function listStatusHistory(projectId: string): Promise<Result<StatusHistoryEntry[]>> {
  const { data, error } = await supabase
    .from('project_status_history')
    .select('id, from_code, to_code, reason, changed_by, changed_at')
    .eq('project_id', projectId)
    .order('changed_at', { ascending: false })
  if (error) return fail(error)
  return {
    data: data.map((row) => ({
      id: row.id,
      fromCode: row.from_code,
      toCode: row.to_code,
      reason: row.reason,
      changedBy: row.changed_by,
      changedAt: row.changed_at,
    })),
  }
}

const isVisitStatus = (value: string): value is VisitStatus => value === 'scheduled' || value === 'done' || value === 'cancelled'

export async function listProjectVisits(projectId: string): Promise<Result<ProjectVisit[]>> {
  const { data, error } = await supabase
    .from('project_visits')
    .select('id, starts_at, ends_at, responsible_id, address_id, contact_id, status, notes')
    .eq('project_id', projectId)
    .order('starts_at')
  if (error) return fail(error)
  return {
    data: data.flatMap((row) =>
      isVisitStatus(row.status)
        ? [{ id: row.id, startsAt: row.starts_at, endsAt: row.ends_at, responsibleId: row.responsible_id, addressId: row.address_id, contactId: row.contact_id, status: row.status, notes: row.notes }]
        : [],
    ),
  }
}

/**
 * Una página del listado, buscada en la BD (RPC `search_projects`: autoriza con `projects:read`, filtra por sucursal
 * y pagina por cursor `(clave de orden, id)`). El total se pide solo en la primera página.
 */
export async function searchProjects(args: ProjectsFilters & { cursor: ProjectsCursor | null }): Promise<Result<ProjectsPage>> {
  const { data, error } = await supabase.rpc('search_projects', {
    p_search: args.search.trim() || undefined,
    p_stage: args.stage ?? undefined,
    p_stale_only: args.staleOnly,
    p_after_key: args.cursor?.key,
    p_after_id: args.cursor?.id,
    p_limit: PROJECTS_PAGE_SIZE,
    p_with_total: args.cursor === null,
    p_order: args.order,
  })
  if (error) return fail(error)
  const total = args.cursor === null ? Number(data[0]?.total ?? 0) : null
  return { data: toProjectsPage(data as ProjectListRow[], PROJECTS_PAGE_SIZE, total, args.order) }
}
