import { describe, expect, it } from 'vitest'
import { PASSWORD_CHANGE_PATH, mustChangePassword, passwordChangePath, passwordChangeRedirect } from './passwordChange'

const flagged = { app_metadata: { must_change_password: true } }

describe('mustChangePassword', () => {
  it('solo true booleano activa la bandera', () => {
    expect(mustChangePassword(flagged)).toBe(true)
    expect(mustChangePassword({ app_metadata: { must_change_password: false } })).toBe(false)
    expect(mustChangePassword({ app_metadata: { must_change_password: 'true' } })).toBe(false)
    expect(mustChangePassword({ app_metadata: { must_change_password: 1 } })).toBe(false)
    expect(mustChangePassword({ app_metadata: {} })).toBe(false)
    expect(mustChangePassword({ app_metadata: null })).toBe(false)
    expect(mustChangePassword({})).toBe(false)
    expect(mustChangePassword(null)).toBe(false)
  })
})

describe('passwordChangePath', () => {
  it('conserva el destino y lo codifica', () => {
    expect(passwordChangePath('/administracion/usuarios?q=a b')).toBe(`${PASSWORD_CHANGE_PATH}?next=${encodeURIComponent('/administracion/usuarios?q=a b')}`)
  })
  it('sin destino o con destino inseguro no lleva next', () => {
    expect(passwordChangePath('/')).toBe(PASSWORD_CHANGE_PATH)
    expect(passwordChangePath('//evil.example')).toBe(PASSWORD_CHANGE_PATH)
    expect(passwordChangePath('https://evil.example')).toBe(PASSWORD_CHANGE_PATH)
  })
})

describe('passwordChangeRedirect', () => {
  it('con la bandera, cualquier ruta salvo la propia redirige', () => {
    expect(passwordChangeRedirect(flagged, '/clientes', '/clientes')).toBe(`${PASSWORD_CHANGE_PATH}?next=%2Fclientes`)
    expect(passwordChangeRedirect(flagged, '/', '/')).toBe(PASSWORD_CHANGE_PATH)
  })
  it('la pantalla de cambio no se redirige a sí misma', () => {
    expect(passwordChangeRedirect(flagged, PASSWORD_CHANGE_PATH, PASSWORD_CHANGE_PATH)).toBeNull()
  })
  it('tolera barra final y mayúsculas en la ruta', () => {
    for (const path of [`${PASSWORD_CHANGE_PATH}/`, `${PASSWORD_CHANGE_PATH}//`, '/Cambiar-Contrasena', '/CAMBIAR-CONTRASENA/']) {
      expect(passwordChangeRedirect(flagged, path, path)).toBeNull()
    }
  })
  it('sin bandera no redirige', () => {
    expect(passwordChangeRedirect({ app_metadata: {} }, '/clientes', '/clientes')).toBeNull()
  })
  it('un next que apunta a la pantalla no genera bucle', () => {
    expect(passwordChangePath(PASSWORD_CHANGE_PATH)).toBe(PASSWORD_CHANGE_PATH)
  })
})
