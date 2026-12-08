import { FunctionsHttpError } from '@supabase/supabase-js'
import { GENERIC_FUNCTION_ERROR, parseFunctionError, type FunctionFailure } from '../../shared/utils/functionError'
import { supabase } from './client'

export type FunctionResult<T> = { data: T } | { error: FunctionFailure }

/**
 * Invoca una Edge Function y normaliza el error: si responde con un estado de error, lee su cuerpo
 * `{ error, message, fields? }` de `error.context`; fallos de red o del relay caen en un mensaje genérico.
 * No registra ni el cuerpo de la petición ni el de la respuesta (pueden llevar contraseñas temporales).
 */
export async function invokeFunction<T>(name: string, body?: Record<string, unknown>): Promise<FunctionResult<T>> {
  const { data, error } = await supabase.functions.invoke<T>(name, body === undefined ? undefined : { body })
  if (!error) return { data: data as T }
  if (error instanceof FunctionsHttpError) {
    const response = error.context as Response
    const payload: unknown = await response.json().catch(() => undefined)
    return { error: parseFunctionError(payload, response.status) }
  }
  return { error: { key: 'network', message: GENERIC_FUNCTION_ERROR } }
}
