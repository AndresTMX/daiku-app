import { describe, expect, it } from 'vitest'
import { GENERIC_FUNCTION_ERROR, parseFunctionError } from './functionError'

describe('parseFunctionError', () => {
  it('usa el mensaje del servidor y conserva la clave', () => {
    expect(parseFunctionError({ error: 'email_taken', message: 'Ese correo ya existe.' }, 409)).toEqual({
      key: 'email_taken',
      message: 'Ese correo ya existe.',
    })
  })

  it('sin message cae al texto por clave', () => {
    expect(parseFunctionError({ error: 'cannot_suspend_self' }, 400).message).toBe('No puedes suspender tu propia cuenta.')
    expect(parseFunctionError({ error: 'password_change_not_detected' }, 409).message).toMatch(/cambio de contraseña/)
  })

  it('con clave desconocida usa el estado HTTP y, al final, el genérico', () => {
    expect(parseFunctionError({ error: 'otra' }, 403).message).toBe('No tienes permiso para hacer esto.')
    expect(parseFunctionError({ error: 'otra' }, 500).message).toBe(GENERIC_FUNCTION_ERROR)
    expect(parseFunctionError(undefined).message).toBe(GENERIC_FUNCTION_ERROR)
    expect(parseFunctionError('texto').key).toBe('unknown')
  })

  it('conserva solo los campos con texto', () => {
    const result = parseFunctionError({ error: 'validation_failed', fields: { email: 'Correo no válido.', roles: 3, nombre: null } }, 422)
    expect(result.fields).toEqual({ email: 'Correo no válido.' })
  })

  it('sin campos útiles no incluye `fields`', () => {
    expect(parseFunctionError({ error: 'validation_failed', fields: {} }, 422)).not.toHaveProperty('fields')
  })
})
