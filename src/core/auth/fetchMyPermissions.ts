import type { ApiError } from '../store/api'
import { supabase } from '../supabase/client'
import { permissionKey, type PermissionKey } from './access'
import type { Action, Module } from './permissions'

/** Lee `my_permissions()`: la misma función de SQL que decide en la BD, ya filtrada por rol, cuenta activa y AAL. */
export async function fetchMyPermissions(): Promise<
  { data: PermissionKey[] } | { error: ApiError }
> {
  const { data, error } = await supabase.rpc('my_permissions')
  if (error) return { error: { message: error.message, code: error.code } }
  return { data: data.map((p) => permissionKey(p.module as Module, p.action as Action)) }
}
