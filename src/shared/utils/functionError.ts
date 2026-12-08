/**
 * Error de una Edge Function de Daiku: el cuerpo es `{ error: "<clave>", message: "<español>", fields? }`.
 * Puro: lo usa `core/supabase/invokeFunction` y se prueba sin red.
 */
export interface FunctionFailure {
  key: string
  message: string
  /** Mensajes por campo (`email`, `first_name`…) cuando la función los entrega. */
  fields?: Record<string, string>
}

export const GENERIC_FUNCTION_ERROR = 'No se pudo completar la acción. Inténtalo de nuevo.'

/** Respaldo en español por clave, para cuando el cuerpo no trae `message`. */
const MESSAGES: Record<string, string> = {
  admin_role_forbidden: 'Solo un administrador puede asignar el rol de administrador.',
  validation_failed: 'Revisa los datos del formulario.',
  invalid_roles: 'Alguno de los roles elegidos no es válido.',
  invalid_branches: 'Alguna de las sucursales elegidas no es válida.',
  email_taken: 'Ya existe un usuario con ese correo.',
  create_failed: 'No se pudo crear el usuario. Inténtalo de nuevo.',
  cannot_target_self: 'No puedes hacer esto sobre tu propia cuenta.',
  cannot_suspend_self: 'No puedes suspender tu propia cuenta.',
  user_not_found: 'El usuario ya no existe.',
  admin_target_forbidden: 'Solo un administrador puede modificar a otro administrador.',
  admin_required: 'Solo un administrador puede realizar esta acción.',
  same_password: 'La contraseña nueva debe ser distinta de la temporal.',
}

const STATUS_FALLBACK: Record<number, string> = {
  401: 'Tu sesión terminó. Vuelve a iniciar sesión.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No se encontró lo que buscabas.',
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Convierte el cuerpo de error (ya leído como JSON, o `undefined` si no era JSON) y el estado HTTP en un mensaje. */
export function parseFunctionError(body: unknown, status?: number): FunctionFailure {
  const record = isRecord(body) ? body : {}
  const key = typeof record.error === 'string' && record.error ? record.error : 'unknown'
  const server = typeof record.message === 'string' ? record.message.trim() : ''
  const message = server || MESSAGES[key] || (status ? STATUS_FALLBACK[status] : undefined) || GENERIC_FUNCTION_ERROR

  let fields: Record<string, string> | undefined
  if (isRecord(record.fields)) {
    const entries = Object.entries(record.fields).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    if (entries.length > 0) fields = Object.fromEntries(entries)
  }
  return fields ? { key, message, fields } : { key, message }
}
