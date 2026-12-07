import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import type { Branch, BranchChanges } from '../domain/branch'

const COLUMNS = 'id, code, name, address, timezone, active'

type Result<T> = { data: T } | { error: ApiError }

/** Lista las sucursales visibles para la sesión: la BD ya filtra por permiso `branches:read` y acceso a la sucursal. */
export async function listBranches(): Promise<Result<Branch[]>> {
  const { data, error } = await supabase.from('branches').select(COLUMNS).order('name')
  if (error) return { error: { message: error.message, code: error.code } }
  return { data }
}

/**
 * Actualiza columnas descriptivas. Con RLS, un UPDATE sin permiso no falla: afecta 0 filas. Por eso se pide la
 * fila de vuelta y `PGRST116` (0 filas) se traduce en un mensaje claro.
 */
export async function updateBranch(id: string, changes: BranchChanges): Promise<Result<Branch>> {
  const { data, error } = await supabase.from('branches').update(changes).eq('id', id).select(COLUMNS).single()
  if (error) {
    const message =
      error.code === 'PGRST116' ? 'No tienes permiso para editar esta sucursal, o ya no existe.' : error.message
    return { error: { message, code: error.code } }
  }
  return { data }
}
