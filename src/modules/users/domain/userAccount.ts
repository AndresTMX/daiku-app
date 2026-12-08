import { normalizeText } from '../../../shared/utils/sanitize'
import { UNNAMED_USER } from './user'

export type UserStatus = 'active' | 'suspended' | 'pending'

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: 'Activo',
  suspended: 'Suspendido',
  pending: 'Pendiente',
}

export const PASSWORD_CHANGE_PENDING_LABEL = 'Cambio de contraseña pendiente'

export interface UserBranch {
  id: string
  name: string
}

/** Usuario del listado de administración (RPC `list_users`, exige `users:read` y devuelve el correo). */
export interface AccountUser {
  id: string
  name: string
  email: string
  roles: string[]
  branches: UserBranch[]
  status: UserStatus
  /** Debe cambiar la contraseña temporal en su próximo ingreso. Se muestra aparte del estado. */
  passwordChangePending: boolean
  lastSignInAt: string | null
}

export interface AccountRow {
  user_id: string
  email: string
  first_name: string | null
  last_name: string | null
  roles: string[] | null
  /** jsonb `[{ id, name }]`; puede venir nulo o con otra forma. */
  branches?: unknown
  must_change_password?: boolean | null
  suspended: boolean
  confirmed: boolean
  last_sign_in_at: string | null
}

/** Suspendido manda sobre pendiente: una cuenta bloqueada no debe verse como una invitación vigente. */
export function userStatus(row: Pick<AccountRow, 'suspended' | 'confirmed'>): UserStatus {
  if (row.suspended) return 'suspended'
  return row.confirmed ? 'active' : 'pending'
}

/** Lee el jsonb de sucursales descartando lo que no tenga `id` y `name` de texto. */
export function parseBranches(value: unknown): UserBranch[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item): UserBranch[] => {
    if (typeof item !== 'object' || item === null) return []
    const { id, name } = item as Record<string, unknown>
    return typeof id === 'string' && typeof name === 'string' ? [{ id, name }] : []
  })
}

export function toAccountUser(row: AccountRow): AccountUser {
  const name = [row.first_name, row.last_name].filter(Boolean).join(' ').trim()
  return {
    id: row.user_id,
    name: name || UNNAMED_USER,
    email: row.email,
    roles: row.roles ?? [],
    branches: parseBranches(row.branches),
    status: userStatus(row),
    passwordChangePending: row.must_change_password === true,
    lastSignInAt: row.last_sign_in_at,
  }
}

/**
 * Qué acciones de administración se ofrecen sobre un usuario. Nunca sobre la propia cuenta (el servidor también
 * lo rechaza). Restablecer la contraseña de una cuenta suspendida no tiene sentido hasta reactivarla.
 */
export interface UserActions {
  resetPassword: boolean
  suspend: boolean
  reactivate: boolean
}

export function availableActions(user: Pick<AccountUser, 'id' | 'status'>, currentUserId: string | null | undefined): UserActions {
  if (user.id === currentUserId) return { resetPassword: false, suspend: false, reactivate: false }
  const suspended = user.status === 'suspended'
  return { resetPassword: !suspended, suspend: !suspended, reactivate: suspended }
}

const fold = (text: string) =>
  normalizeText(text)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()

/** Todas las palabras de la búsqueda (en cualquier orden, sin acentos ni mayúsculas) deben aparecer en nombre o correo. */
export function filterUsers(users: AccountUser[], search: string): AccountUser[] {
  const terms = fold(search.slice(0, 100)).split(' ').filter(Boolean)
  if (terms.length === 0) return users
  return users.filter((user) => {
    const haystack = fold(`${user.name} ${user.email}`)
    return terms.every((term) => haystack.includes(term))
  })
}
