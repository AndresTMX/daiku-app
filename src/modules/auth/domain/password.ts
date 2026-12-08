/**
 * Política de la contraseña nueva (cambio obligatorio del primer ingreso). Es experiencia de uso: el servidor
 * aplica la suya y, además, rechaza repetir la contraseña actual (`same_password`, ver `authService`).
 */
export const PASSWORD_MIN_LENGTH = 12
/** bcrypt solo considera los primeros 72 bytes; más largo no aporta y se rechaza para no truncar en silencio. */
export const PASSWORD_MAX_LENGTH = 72

export interface PasswordRequirement {
  id: 'length' | 'letter' | 'digit'
  label: string
  met: boolean
}

export function passwordRequirements(password: string): PasswordRequirement[] {
  return [
    { id: 'length', label: `Al menos ${PASSWORD_MIN_LENGTH} caracteres`, met: password.length >= PASSWORD_MIN_LENGTH },
    { id: 'letter', label: 'Al menos una letra (A-Z, sin contar ñ ni acentos)', met: /[A-Za-z]/.test(password) },
    { id: 'digit', label: 'Al menos un número', met: /[0-9]/.test(password) },
  ]
}

export type PasswordCheck = { ok: true } | { ok: false; errors: { password?: string; confirm?: string } }

/** La contraseña no se recorta ni se normaliza: lo escrito es lo que se guarda. */
export function validateNewPassword(password: string, confirm: string): PasswordCheck {
  const errors: { password?: string; confirm?: string } = {}
  if (password.length > PASSWORD_MAX_LENGTH) errors.password = `Usa como máximo ${PASSWORD_MAX_LENGTH} caracteres.`
  else if (password.trim() === '') errors.password = 'Escribe la contraseña nueva.'
  else if (passwordRequirements(password).some((r) => !r.met)) errors.password = 'La contraseña no cumple los requisitos.'
  if (confirm !== password) errors.confirm = 'Las contraseñas no coinciden.'
  return Object.keys(errors).length === 0 ? { ok: true } : { ok: false, errors }
}
