import { describe, expect, it } from 'vitest'
import { isValidTimezone, parseBranchForm } from './branch'

const valid = { name: 'Punto Sao Paulo', address: '', timezone: 'America/Mexico_City', active: true }

describe('isValidTimezone', () => {
  it('acepta zonas IANA y rechaza el resto', () => {
    expect(isValidTimezone('America/Mexico_City')).toBe(true)
    expect(isValidTimezone('Marte/Olympus')).toBe(false)
    expect(isValidTimezone('')).toBe(false)
  })
})

describe('parseBranchForm', () => {
  it('recorta espacios y convierte la dirección vacía en null', () => {
    expect(parseBranchForm({ ...valid, name: '  Centro  ', address: '   ' })).toEqual({
      ok: true,
      value: { name: 'Centro', address: null, timezone: 'America/Mexico_City', active: true },
    })
  })

  it('conserva la dirección escrita', () => {
    const r = parseBranchForm({ ...valid, address: ' Calle 1 ' })
    expect(r.ok && r.value.address).toBe('Calle 1')
  })

  it('rechaza nombre vacío o solo espacios', () => {
    const r = parseBranchForm({ ...valid, name: '   ' })
    expect(r).toEqual({ ok: false, errors: { name: expect.any(String) } })
  })

  it('rechaza una zona horaria inexistente', () => {
    const r = parseBranchForm({ ...valid, timezone: 'Nope/Nada' })
    expect(r).toEqual({ ok: false, errors: { timezone: expect.any(String) } })
  })

  it('reporta todos los errores a la vez', () => {
    const r = parseBranchForm({ ...valid, name: '', timezone: '' })
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['name', 'timezone'])
  })
})
