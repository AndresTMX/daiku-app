import { describe, expect, it } from 'vitest'
import { availableActions, filterUsers, parseBranches, toAccountUser, userStatus, type AccountUser } from './userAccount'

const user = (over: Partial<AccountUser>): AccountUser => ({
  id: '1',
  name: 'Ana Pérez',
  email: 'ana@example.com',
  roles: [],
  branches: [],
  passwordChangePending: false,
  status: 'active',
  lastSignInAt: null,
  ...over,
})

describe('userStatus', () => {
  it('distingue activo, pendiente y suspendido', () => {
    expect(userStatus({ suspended: false, confirmed: true })).toBe('active')
    expect(userStatus({ suspended: false, confirmed: false })).toBe('pending')
    expect(userStatus({ suspended: true, confirmed: true })).toBe('suspended')
  })

  it('suspendido tiene prioridad sobre pendiente', () => {
    expect(userStatus({ suspended: true, confirmed: false })).toBe('suspended')
  })
})

describe('toAccountUser', () => {
  it('arma el nombre y tolera perfil y roles vacíos', () => {
    const row = {
      user_id: 'u1',
      email: 'a@example.com',
      first_name: null,
      last_name: null,
      roles: null,
      suspended: false,
      confirmed: false,
      last_sign_in_at: null,
    }
    expect(toAccountUser(row)).toEqual({
      id: 'u1',
      name: 'Usuario sin nombre',
      email: 'a@example.com',
      roles: [],
      branches: [],
      passwordChangePending: false,
      status: 'pending',
      lastSignInAt: null,
    })
  })
})

describe('filterUsers', () => {
  const users = [user({}), user({ id: '2', name: 'Luis Gómez', email: 'luis@example.com' })]

  it('sin texto devuelve todo', () => {
    expect(filterUsers(users, '   ')).toHaveLength(2)
  })

  it('ignora acentos y mayúsculas', () => {
    expect(filterUsers(users, 'PEREZ').map((u) => u.id)).toEqual(['1'])
    expect(filterUsers(users, 'gomez').map((u) => u.id)).toEqual(['2'])
  })

  it('busca por correo y por palabras en cualquier orden', () => {
    expect(filterUsers(users, 'luis@').map((u) => u.id)).toEqual(['2'])
    expect(filterUsers(users, 'perez ana').map((u) => u.id)).toEqual(['1'])
  })

  it('sin coincidencias devuelve vacío y no interpreta comodines', () => {
    expect(filterUsers(users, 'zzz')).toEqual([])
    expect(filterUsers(users, '%')).toEqual([])
  })
})

describe('toAccountUser: sucursales y cambio de contraseña', () => {
  const base = { user_id: 'u1', email: 'a@example.com', first_name: 'A', last_name: 'B', roles: [], suspended: false, confirmed: true, last_sign_in_at: null }

  it('lee sucursales y la bandera de cambio pendiente', () => {
    const result = toAccountUser({ ...base, branches: [{ id: 'b1', name: 'Centro' }], must_change_password: true })
    expect(result.branches).toEqual([{ id: 'b1', name: 'Centro' }])
    expect(result.passwordChangePending).toBe(true)
    expect(result.status).toBe('active')
  })

  it('la bandera solo vale con true; nulo o ausente es falso', () => {
    expect(toAccountUser({ ...base, must_change_password: null }).passwordChangePending).toBe(false)
    expect(toAccountUser(base).passwordChangePending).toBe(false)
  })
})

describe('parseBranches', () => {
  it('descarta lo que no tenga id y name de texto', () => {
    expect(parseBranches([{ id: 'b1', name: 'Centro' }, { id: 1, name: 'x' }, null, 'y', { id: 'b2' }])).toEqual([{ id: 'b1', name: 'Centro' }])
    expect(parseBranches(null)).toEqual([])
    expect(parseBranches({})).toEqual([])
  })
})

describe('availableActions', () => {
  it('sobre la propia cuenta no se ofrece nada', () => {
    expect(availableActions({ id: 'me', status: 'active' }, 'me')).toEqual({ resetPassword: false, suspend: false, reactivate: false })
  })

  it('activo o pendiente: restablecer y suspender', () => {
    expect(availableActions({ id: 'x', status: 'active' }, 'me')).toEqual({ resetPassword: true, suspend: true, reactivate: false })
    expect(availableActions({ id: 'x', status: 'pending' }, 'me')).toEqual({ resetPassword: true, suspend: true, reactivate: false })
  })

  it('suspendido: solo reactivar', () => {
    expect(availableActions({ id: 'x', status: 'suspended' }, 'me')).toEqual({ resetPassword: false, suspend: false, reactivate: true })
  })

  it('sin usuario actual conocido no se asume que sea la propia cuenta', () => {
    expect(availableActions({ id: 'x', status: 'active' }, undefined).suspend).toBe(true)
  })
})
