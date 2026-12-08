import { describe, expect, it } from 'vitest'
import { countPieces, FINISH_LABELS, formatDimensions, HARDWARE_LABELS, listFields, SURVEY_SPACES, summarizeSpace } from './projectSurveyPreview'

describe('formatDimensions', () => {
  it('alto × ancho × fondo en cm', () => expect(formatDimensions({ height: 220, width: 180, depth: 60 })).toBe('220 × 180 × 60 cm'))
  it('decimales con coma', () => expect(formatDimensions({ height: 2.5, width: 90, depth: 35.5 })).toBe('2,5 × 90 × 35,5 cm'))
})

describe('summarizeSpace', () => {
  it('cuenta muebles y piezas', () => {
    const cocina = SURVEY_SPACES.find((space) => space.id === 'cocina')!
    expect(countPieces(cocina)).toBe(9)
    expect(summarizeSpace(cocina)).toBe('4 muebles · 9 piezas')
  })
  it('singular y vacío', () => {
    expect(summarizeSpace({ id: 'x', name: 'X', furniture: [{ ...SURVEY_SPACES[0].furniture[2] }] })).toBe('1 mueble · 1 pieza')
    expect(summarizeSpace({ id: 'x', name: 'X', furniture: [] })).toBe('Sin muebles')
  })
})

describe('listFields', () => {
  it('omite campos vacíos y respeta el orden', () => {
    expect(listFields({ front: 'Espresso', top: 'Siena' }, FINISH_LABELS)).toEqual([{ label: 'Frente', value: 'Espresso' }, { label: 'Cubierta', value: 'Siena' }])
    expect(listFields({}, HARDWARE_LABELS)).toEqual([])
  })
})

describe('datos de ejemplo', () => {
  const all = SURVEY_SPACES.flatMap((space) => space.furniture)
  it('los códigos siguen el patrón DK_ y no se repiten', () => {
    for (const item of all) expect(item.code).toMatch(/^DK_[A-Z0-9]+(_[A-Z0-9]+)+$/)
    expect(new Set(all.map((item) => item.code)).size).toBe(all.length)
  })
  it('hay un espacio sin muebles y cantidades válidas', () => {
    expect(SURVEY_SPACES.some((space) => space.furniture.length === 0)).toBe(true)
    for (const item of all) expect(item.quantity).toBeGreaterThan(0)
  })
})
