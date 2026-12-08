import { checkEmail, checkName, type Checked } from '../../../shared/utils/sanitize'

/** Cuerpo de la Edge Function `createUser`. */
export interface CreateUserInput {
  email: string
  first_name: string
  last_name: string
  roles: string[]
  branch_ids: string[]
}

/** Credenciales de un solo uso. Solo viven en el estado local de un componente: nunca en la caché ni en el store. */
export interface Credentials {
  email: string
  temporaryPassword: string
}

export interface CreateUserForm {
  email: string
  firstName: string
  lastName: string
  roles: string[]
  branchIds: string[]
}

export type CreateUserFormErrors = Partial<Record<'email' | 'firstName' | 'lastName' | 'roles', string>>

export const NAME_MAX = 80

const required = (checked: Checked<string>, message: string): Checked<string> =>
  checked.ok && checked.value === '' ? { ok: false, error: message } : checked

/** Sanea y valida el alta. El correo va en minúsculas; las sucursales pueden quedar vacías, los roles no. */
export function parseCreateUserForm(form: CreateUserForm): { ok: true; value: CreateUserInput } | { ok: false; errors: CreateUserFormErrors } {
  const email = required(checkEmail(form.email), 'Escribe el correo.')
  const firstName = required(checkName(form.firstName, { what: 'el nombre', max: NAME_MAX }), 'Escribe el nombre.')
  const lastName = required(checkName(form.lastName, { what: 'el apellido', max: NAME_MAX }), 'Escribe el apellido.')

  const errors: CreateUserFormErrors = {}
  if (!email.ok) errors.email = email.error
  if (!firstName.ok) errors.firstName = firstName.error
  if (!lastName.ok) errors.lastName = lastName.error
  if (form.roles.length === 0) errors.roles = 'Elige al menos un rol.'
  if (!email.ok || !firstName.ok || !lastName.ok || errors.roles) return { ok: false, errors }

  return {
    ok: true,
    value: {
      email: email.value,
      first_name: firstName.value,
      last_name: lastName.value,
      roles: [...new Set(form.roles)],
      branch_ids: [...new Set(form.branchIds)],
    },
  }
}

/** Campos del servidor (`first_name`…) → campos del formulario, para mostrar `fields` de un 422 junto a cada input. */
export function serverFieldErrors(fields: Record<string, string> | undefined): CreateUserFormErrors {
  if (!fields) return {}
  const map: Record<string, keyof CreateUserFormErrors> = { email: 'email', first_name: 'firstName', last_name: 'lastName', roles: 'roles' }
  const errors: CreateUserFormErrors = {}
  for (const [key, message] of Object.entries(fields)) {
    const target = map[key]
    if (target) errors[target] = message
  }
  return errors
}
