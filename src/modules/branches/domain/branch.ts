/** Sucursal tal como la entrega la BD (`public.branches`). `code` es identificador estable y no se edita. */
export interface Branch {
  id: string
  code: string
  name: string
  address: string | null
  timezone: string
  active: boolean
}

/** Columnas que el cliente puede modificar (el GRANT de la BD no incluye `code`). */
export type BranchChanges = Pick<Branch, 'name' | 'address' | 'timezone' | 'active'>

export function isValidTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('es-MX', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export type BranchFieldErrors = Partial<Record<'name' | 'timezone', string>>

/** Normaliza el formulario (recorta espacios, vacío → null) y devuelve los errores por campo. */
export function parseBranchForm(input: {
  name: string
  address: string
  timezone: string
  active: boolean
}): { ok: true; value: BranchChanges } | { ok: false; errors: BranchFieldErrors } {
  const name = input.name.trim()
  const timezone = input.timezone.trim()
  const errors: BranchFieldErrors = {}
  if (!name) errors.name = 'Escribe el nombre de la sucursal.'
  if (!timezone) errors.timezone = 'Escribe la zona horaria.'
  else if (!isValidTimezone(timezone)) errors.timezone = 'Zona horaria no válida (ej. America/Mexico_City).'
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, value: { name, address: input.address.trim() || null, timezone, active: input.active } }
}
