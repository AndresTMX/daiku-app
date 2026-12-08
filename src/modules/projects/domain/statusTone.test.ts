import { describe, expect, it } from 'vitest'
import { statusTone } from './statusTone'

describe('statusTone', () => {
  it('cada estatus conocido tiene su propio color', () => {
    const codes = ['new', 'visit_scheduled', 'visited', 'quoted', 'accepted', 'in_progress', 'completed', 'lost']
    expect(new Set(codes.map((code) => statusTone(code).fill)).size).toBe(codes.length)
  })

  it('un código desconocido sale neutro', () => {
    expect(statusTone('otro')).toEqual(statusTone('también-otro'))
    expect(statusTone('otro').fill).toContain('zinc')
  })
})
