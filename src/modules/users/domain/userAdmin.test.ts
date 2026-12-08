import { describe, expect, it } from 'vitest'
import { parseCreateUserForm, serverFieldErrors } from './userAdmin'

const form = { email: '  Ana@Example.COM ', firstName: ' Ana ', lastName: 'Pérez', roles: ['ventas'], branchIds: [] as string[] }

describe('parseCreateUserForm', () => {
  it('sanea: correo en minúsculas, nombres sin espacios sobrantes y sucursales opcionales', () => {
    expect(parseCreateUserForm(form)).toEqual({
      ok: true,
      value: { email: 'ana@example.com', first_name: 'Ana', last_name: 'Pérez', roles: ['ventas'], branch_ids: [] },
    })
  })

  it('exige correo, nombre, apellido y al menos un rol', () => {
    const result = parseCreateUserForm({ email: '', firstName: ' ', lastName: '', roles: [], branchIds: [] })
    expect(result).toEqual({
      ok: false,
      errors: { email: 'Escribe el correo.', firstName: 'Escribe el nombre.', lastName: 'Escribe el apellido.', roles: 'Elige al menos un rol.' },
    })
  })

  it('rechaza un correo con forma inválida', () => {
    expect(parseCreateUserForm({ ...form, email: 'no-es-correo' })).toMatchObject({ ok: false, errors: { email: expect.any(String) } })
  })

  it('quita duplicados de roles y sucursales', () => {
    const result = parseCreateUserForm({ ...form, roles: ['a', 'a'], branchIds: ['b', 'b'] })
    expect(result).toMatchObject({ ok: true, value: { roles: ['a'], branch_ids: ['b'] } })
  })
})

describe('serverFieldErrors', () => {
  it('traduce los campos del servidor a los del formulario e ignora los desconocidos', () => {
    expect(serverFieldErrors({ first_name: 'Muy largo.', email: 'Inválido.', otro: 'x' })).toEqual({ firstName: 'Muy largo.', email: 'Inválido.' })
    expect(serverFieldErrors(undefined)).toEqual({})
  })
})
