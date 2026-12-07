import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import { toDirectoryUser, type DirectoryUser } from '../domain/user'

type Result<T> = { data: T } | { error: ApiError }

/** Directorio de nombres (RPC `user_directory`: exige `clients:read` y no devuelve correos). */
export async function listUserDirectory(): Promise<Result<DirectoryUser[]>> {
  const { data, error } = await supabase.rpc('user_directory')
  if (error) {
    return { error: { message: error.code === '42501' ? 'No tienes permiso para ver a los usuarios.' : error.message, code: error.code } }
  }
  return { data: data.map(toDirectoryUser) }
}
