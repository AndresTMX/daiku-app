import { describe, expect, it } from 'vitest'
import { hasGrant, toRoleOverview } from './role'

describe('toRoleOverview', () => {
  it('lee las concesiones y el conteo (llega como bigint en texto)', () => {
    const role = toRoleOverview({
      name: 'admin',
      description: 'Acceso total',
      user_count: '2',
      full_access: true,
      permissions: [
        { module: 'users', action: 'read' },
        { module: 'clients', action: 'manage' },
      ],
    })
    expect(role.userCount).toBe(2)
    expect(role.fullAccess).toBe(true)
    expect(hasGrant(role, 'users', 'read')).toBe(true)
    expect(hasGrant(role, 'clients', 'manage')).toBe(true)
    expect(role.grants.length).toBe(2)
  })

  it('ignora módulos, acciones y formas desconocidas', () => {
    const role = toRoleOverview({
      name: 'x',
      description: null,
      user_count: 0,
      full_access: false,
      permissions: [{ module: 'nuevo', action: 'read' }, { module: 'users', action: 'borrar' }, null, 'users:read'],
    })
    expect(role.grants.length).toBe(0)
  })

  it('tolera permissions que no es un arreglo', () => {
    expect(toRoleOverview({ name: 'x', description: null, user_count: 0, full_access: false, permissions: null }).grants.length).toBe(0)
  })
})
