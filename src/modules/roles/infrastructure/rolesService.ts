import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import { toRoleOverview, type RoleOverview } from '../domain/role'

type Result<T> = { data: T } | { error: ApiError }

/** Roles con sus usuarios y concesiones (RPC `list_roles_overview`: exige `roles:read`). */
export async function listRolesOverview(): Promise<Result<RoleOverview[]>> {
  const { data, error } = await supabase.rpc('list_roles_overview')
  if (error) {
    return { error: { message: error.code === '42501' ? 'No tienes permiso para ver los roles.' : error.message, code: error.code } }
  }
  return { data: data.map(toRoleOverview) }
}
