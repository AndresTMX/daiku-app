import { describe, expect, it } from 'vitest'
import { checkEmail, checkMultiline, checkName, checkPhone, checkPostalCode, checkStreetNumber, normalizeText } from './sanitize'

const name = { what: 'el nombre', max: 20 }

describe('normalizeText', () => {
  it('colapsa espacios, quita controles y normaliza a NFC', () => {
    expect(normalizeText('  Ana \t  \n Pérez\u0000 ')).toBe('Ana Pérez')
    // «ñ» descompuesta (n + tilde combinante) debe quedar como el carácter único.
    expect(normalizeText('Nuñez'.normalize('NFD'))).toBe('Nuñez'.normalize('NFC'))
  })
})

describe('checkName', () => {
  it('acepta acentos, ñ y la puntuación de razones sociales, sin cambiar mayúsculas', () => {
    expect(checkName('  Clínica   Ñandú S.A. de C.V.  ', { what: 'el nombre', max: 40 })).toEqual({ ok: true, value: 'Clínica Ñandú S.A. de C.V.' })
    expect(checkName("O'Brien & Hijos (Sur) #3", { what: 'el nombre', max: 40 }).ok).toBe(true)
  })
  it('rechaza símbolos que no son de un nombre', () => {
    for (const bad of ['<script>', 'Ana; DROP', 'a@b', 'Ana{1}', '***', 'x=1', '😀']) expect(checkName(bad, name).ok).toBe(false)
  })
  it('respeta el máximo y deja pasar el vacío (el parser decide si es obligatorio)', () => {
    expect(checkName('a'.repeat(21), name).ok).toBe(false)
    expect(checkName('   ', name)).toEqual({ ok: true, value: '' })
  })
  it('no acepta un nombre sin letras ni dígitos', () => {
    expect(checkName('.-/', name).ok).toBe(false)
  })
})

describe('checkEmail', () => {
  it('pasa a minúsculas y recorta', () => {
    expect(checkEmail('  Ana.Perez+obra@Example.COM ')).toEqual({ ok: true, value: 'ana.perez+obra@example.com' })
  })
  it('rechaza formas inválidas', () => {
    for (const bad of ['ana', 'ana@', '@x.com', 'ana@x', 'a b@x.com', 'ana@x..com', 'ana@@x.com', 'ana@x.c', 'ñ@x.com', '<a>@x.com']) expect(checkEmail(bad).ok).toBe(false)
  })
  it('vacío es válido', () => {
    expect(checkEmail(' ')).toEqual({ ok: true, value: '' })
  })
})

describe('checkPhone', () => {
  it('da un formato único a 10 dígitos', () => {
    expect(checkPhone('(55) 1234-5678')).toEqual({ ok: true, value: '55 1234 5678' })
    expect(checkPhone('5512345678')).toEqual({ ok: true, value: '55 1234 5678' })
    expect(checkPhone('442.123.4567')).toEqual({ ok: true, value: '442 123 4567' })
  })
  it('acepta internacional con +', () => {
    expect(checkPhone('+52 55 1234 5678')).toEqual({ ok: true, value: '+525512345678' })
  })
  it('rechaza letras, longitudes incorrectas y + en medio', () => {
    for (const bad of ['55 1234 abcd', '12345', '551234567890', '55+1234 5678', '+123', 'ext 5']) expect(checkPhone(bad).ok).toBe(false)
  })
  it('vacío es válido', () => {
    expect(checkPhone('')).toEqual({ ok: true, value: '' })
  })
})

describe('checkStreetNumber / checkPostalCode / checkMultiline', () => {
  it('números de domicilio', () => {
    expect(checkStreetNumber(' 12-B ')).toEqual({ ok: true, value: '12-B' })
    expect(checkStreetNumber('S/N').ok).toBe(true)
    expect(checkStreetNumber('1;2').ok).toBe(false)
    expect(checkStreetNumber('9'.repeat(21)).ok).toBe(false)
  })
  it('código postal de 5 dígitos', () => {
    expect(checkPostalCode('04000').ok).toBe(true)
    expect(checkPostalCode('')).toEqual({ ok: true, value: '' })
    expect(checkPostalCode('0400').ok).toBe(false)
    expect(checkPostalCode('04A00').ok).toBe(false)
  })
  it('varias líneas: conserva saltos, limpia espacios y respeta el máximo', () => {
    expect(checkMultiline(' uno  \r\n\r\n\r\n\r\n  dos\u0000 ', { what: 'la nota', max: 50 })).toEqual({ ok: true, value: 'uno\n\ndos' })
    expect(checkMultiline('x'.repeat(11), { what: 'la nota', max: 10 }).ok).toBe(false)
  })
})
