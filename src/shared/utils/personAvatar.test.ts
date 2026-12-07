import { describe, expect, it } from 'vitest'
import { hueOf, initialsOf } from './personAvatar'

describe('initialsOf', () => {
  it('toma la primera letra de las dos primeras palabras', () => {
    expect(initialsOf('Ada Admin')).toBe('AA')
    expect(initialsOf('  ada   maría  lópez ')).toBe('AM')
  })
  it('con una sola palabra devuelve una inicial', () => {
    expect(initialsOf('Daiku')).toBe('D')
  })
  it('sin nombre devuelve un signo de interrogación', () => {
    expect(initialsOf('   ')).toBe('?')
    expect(initialsOf('')).toBe('?')
  })
  it('respeta letras con acento y la eñe', () => {
    expect(initialsOf('Ñandú Árbol')).toBe('ÑÁ')
  })
})

describe('hueOf', () => {
  it('es estable para el mismo nombre, sin importar mayúsculas ni espacios en los bordes', () => {
    expect(hueOf('Ada Admin')).toBe(hueOf('  ada admin '))
  })
  it('queda entre 0 y 359', () => {
    for (const name of ['', 'A', 'Ada Admin', 'Ñandú Árbol', 'x'.repeat(500)]) {
      const hue = hueOf(name)
      expect(hue).toBeGreaterThanOrEqual(0)
      expect(hue).toBeLessThan(360)
    }
  })
})
