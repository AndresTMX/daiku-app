import { describe, expect, it } from 'vitest'
import { passwordRequirements, validateNewPassword } from './password'

const GOOD = 'Cambio-seguro-2026'

describe('passwordRequirements', () => {
  it('marca cada requisito por separado', () => {
    const met = (pw: string) => Object.fromEntries(passwordRequirements(pw).map((r) => [r.id, r.met]))
    expect(met('abc')).toEqual({ length: false, letter: true, digit: false })
    expect(met('123456789012')).toEqual({ length: true, letter: false, digit: true })
    expect(met(GOOD)).toEqual({ length: true, letter: true, digit: true })
  })
})

describe('validateNewPassword', () => {
  it('acepta una contraseña válida y confirmada', () => {
    expect(validateNewPassword(GOOD, GOOD)).toEqual({ ok: true })
  })

  it('rechaza menos de 12 caracteres', () => {
    expect(validateNewPassword('Corta1', 'Corta1')).toMatchObject({ ok: false, errors: { password: expect.any(String) } })
  })

  it('exige letra y número', () => {
    expect(validateNewPassword('sololetrassololetras', 'sololetrassololetras').ok).toBe(false)
    expect(validateNewPassword('123456789012345', '123456789012345').ok).toBe(false)
  })

  it('la letra debe ser ASCII: ñ y acentos no cuentan', () => {
    expect(validateNewPassword('ñúéíóáñúéíóáñ1', 'ñúéíóáñúéíóáñ1').ok).toBe(false)
    expect(passwordRequirements('ñúéíóáñúéíóáñ1').find((r) => r.id === 'letter')?.met).toBe(false)
  })

  it('rechaza vacía o solo espacios', () => {
    expect(validateNewPassword('            ', '            ')).toMatchObject({ ok: false })
  })

  it('rechaza más de 72 caracteres', () => {
    const long = `a1${'x'.repeat(71)}`
    expect(validateNewPassword(long, long)).toMatchObject({ ok: false, errors: { password: expect.any(String) } })
  })

  it('exige que la confirmación coincida', () => {
    expect(validateNewPassword(GOOD, `${GOOD}x`)).toEqual({ ok: false, errors: { confirm: 'Las contraseñas no coinciden.' } })
  })

  it('no recorta espacios: lo escrito es lo guardado', () => {
    expect(validateNewPassword(`${GOOD} `, GOOD)).toMatchObject({ ok: false, errors: { confirm: expect.any(String) } })
  })
})
