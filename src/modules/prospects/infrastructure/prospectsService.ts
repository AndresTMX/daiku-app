import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import type { Json } from '../../../core/supabase/database.types'
import type { ProspectPayload } from '../domain/prospect'

type Result<T> = { data: T } | { error: ApiError }

const MESSAGES: Record<string, string> = {
  '42501': 'No tienes permiso para crear prospectos en esa sucursal o para crear clientes.',
  '23P01': 'Esa persona ya tiene un levantamiento a esa hora. Elige otro horario u otra persona.',
}

/** Crea cliente (si es nuevo), domicilio, proyecto y levantamiento en una sola transacción; devuelve el id del proyecto. */
export async function createProspect(payload: ProspectPayload): Promise<Result<string>> {
  const { data, error } = await supabase.rpc('create_prospect', { p_payload: payload as unknown as Json })
  if (error) return { error: { message: MESSAGES[error.code] ?? error.message, code: error.code } }
  return { data }
}
