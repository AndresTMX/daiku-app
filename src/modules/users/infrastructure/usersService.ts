import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import { invokeFunction, type FunctionResult } from '../../../core/supabase/invokeFunction'
import { toDirectoryUser, type DirectoryUser } from '../domain/user'
import { toAccountUser, type AccountUser } from '../domain/userAccount'
import type { CreateUserInput } from '../domain/userAdmin'

type Result<T> = { data: T } | { error: ApiError }

/** Directorio de nombres (RPC `user_directory`: exige `clients:read` y no devuelve correos). */
export async function listUserDirectory(): Promise<Result<DirectoryUser[]>> {
  const { data, error } = await supabase.rpc('user_directory')
  if (error) {
    return { error: { message: error.code === '42501' ? 'No tienes permiso para ver a los usuarios.' : error.message, code: error.code } }
  }
  return { data: data.map(toDirectoryUser) }
}

/** Listado de administración (RPC `list_users`: exige `users:read`). */
export async function listAccountUsers(): Promise<Result<AccountUser[]>> {
  const { data, error } = await supabase.rpc('list_users')
  if (error) {
    return { error: { message: error.code === '42501' ? 'No tienes permiso para ver a los usuarios.' : error.message, code: error.code } }
  }
  return { data: data.map((row) => toAccountUser(row)) }
}

/** Roles asignables (RPC `list_roles`: exige `users:read`). */
export interface RoleOption {
  name: string
  description: string
}

export async function listRoles(): Promise<Result<RoleOption[]>> {
  const { data, error } = await supabase.rpc('list_roles')
  if (error) {
    return { error: { message: error.code === '42501' ? 'No tienes permiso para ver los roles.' : error.message, code: error.code } }
  }
  return { data: data.map(({ name, description }) => ({ name, description })) }
}

/** Alta (Edge Function `createUser`). La respuesta trae la contraseña temporal: quien llama no debe guardarla en la caché. */
export function createUser(input: CreateUserInput): Promise<FunctionResult<{ user_id: string; email: string; temporary_password: string }>> {
  return invokeFunction('createUser', { ...input })
}

/** Nueva contraseña temporal (Edge Function `resetUserPassword`). Misma advertencia que `createUser`. */
export function resetUserPassword(userId: string): Promise<FunctionResult<{ user_id: string; temporary_password: string }>> {
  return invokeFunction('resetUserPassword', { user_id: userId })
}

/** Suspende o reactiva (Edge Function `setUserActive`). */
export function setUserActive(userId: string, active: boolean): Promise<FunctionResult<{ user_id: string; active: boolean }>> {
  return invokeFunction('setUserActive', { user_id: userId, active })
}
