/**
 * Persona del directorio de la organización: solo nombre (la BD no expone correos aquí). Sirve para mostrar quién
 * escribió algo y para elegir a quién se asigna trabajo.
 */
export interface DirectoryUser {
  id: string
  name: string
  /** Puede tomar trabajo: aceptó la invitación y la cuenta no está suspendida. Una cuenta inactiva sigue en el directorio. */
  active: boolean
}

export interface DirectoryRow {
  user_id: string
  first_name: string | null
  last_name: string | null
  active: boolean
}

export const UNNAMED_USER = 'Usuario sin nombre'

export function toDirectoryUser(row: DirectoryRow): DirectoryUser {
  const name = [row.first_name, row.last_name].filter(Boolean).join(' ').trim()
  return { id: row.user_id, name: name || UNNAMED_USER, active: row.active }
}
