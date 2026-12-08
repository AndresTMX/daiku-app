import { describe, expect, it } from 'vitest'
import { daysAgoLabel, mapsSearchUrl, previewFigures, toProjectListItem, toProjectsPage, type ProjectListRow } from './projectList'

const row = (id: string, overrides: Partial<ProjectListRow> = {}): ProjectListRow => ({
  id,
  name: `Proyecto ${id}`,
  client_id: 'c1',
  client_name: 'Cliente',
  branch_id: 'b1',
  branch_name: 'Sucursal',
  status_code: 'quoted',
  status_name: 'Cotizado',
  stage: 'prospect',
  status_changed_at: `2026-01-${id.padStart(2, '0')}T10:00:00Z`,
  stale: false,
  responsible_id: null,
  next_visit_at: null,
  address_summary: '  ',
  ...overrides,
})

describe('toProjectListItem', () => {
  it('mapea la fila y normaliza el domicilio vacío a null', () => {
    const item = toProjectListItem(row('1'))
    expect(item).toMatchObject({ id: '1', clientId: 'c1', statusName: 'Cotizado', stage: 'prospect', addressSummary: null, nextVisitAt: null })
  })

  it('descarta una etapa desconocida', () => {
    expect(toProjectListItem(row('1', { stage: 'otra' }))).toBeNull()
  })
})

describe('toProjectsPage', () => {
  it('con limit + 1 filas muestra limit y el cursor apunta a la última mostrada', () => {
    const page = toProjectsPage([row('3'), row('2'), row('1')], 2, 9)
    expect(page.items.map((item) => item.id)).toEqual(['3', '2'])
    expect(page.nextCursor).toEqual({ key: '2026-01-02T10:00:00Z', id: '2' })
    expect(page.total).toBe(9)
  })

  it('ordenado por visita el cursor usa la próxima visita, o infinity si no tiene', () => {
    const withVisit = toProjectsPage([row('3'), row('2', { next_visit_at: '2026-02-01T10:00:00Z' }), row('1')], 2, null, 'next_visit')
    expect(withVisit.nextCursor).toEqual({ key: '2026-02-01T10:00:00Z', id: '2' })
    const noVisit = toProjectsPage([row('3'), row('2', { next_visit_at: null }), row('1')], 2, null, 'next_visit')
    expect(noVisit.nextCursor).toEqual({ key: 'infinity', id: '2' })
  })

  it('sin fila extra no hay siguiente página', () => {
    const page = toProjectsPage([row('2'), row('1')], 2)
    expect(page.nextCursor).toBeNull()
    expect(page.total).toBeNull()
  })

  it('el cursor no se pierde si la última fila mostrada se descarta', () => {
    const page = toProjectsPage([row('3'), row('2', { stage: 'x' }), row('1')], 2)
    expect(page.items.map((item) => item.id)).toEqual(['3'])
    expect(page.nextCursor?.id).toBe('2')
  })

  it('lista vacía', () => {
    expect(toProjectsPage([], 2)).toEqual({ items: [], nextCursor: null, total: null })
  })
})

describe('previewFigures', () => {
  it('es determinística por id', () => {
    expect(previewFigures('abc')).toEqual(previewFigures('abc'))
  })

  it('queda en rangos razonables y el anticipo no excede lo cotizado', () => {
    for (const id of ['a', 'b', 'c', 'd', '123e4567-e89b-12d3-a456-426614174000']) {
      const { quoted, advance, progress } = previewFigures(id)
      expect(quoted).toBeGreaterThanOrEqual(20_000)
      expect(advance).toBeGreaterThan(0)
      expect(advance).toBeLessThan(quoted)
      expect(progress).toBeGreaterThanOrEqual(0)
      expect(progress).toBeLessThanOrEqual(100)
      expect(progress % 5).toBe(0)
    }
  })

  it('ids distintos suelen dar valores distintos', () => {
    expect(previewFigures('a').quoted).not.toBe(previewFigures('b').quoted)
  })
})

describe('daysAgoLabel', () => {
  it('cubre hoy, singular y plural', () => {
    expect(daysAgoLabel(0)).toBe('hoy')
    expect(daysAgoLabel(1)).toBe('hace 1 día')
    expect(daysAgoLabel(16)).toBe('hace 16 días')
  })
})

describe('mapsSearchUrl', () => {
  it('codifica el domicilio en la URL de búsqueda de Maps', () => {
    expect(mapsSearchUrl(' Av. Reforma 12, Col. Centro & Cía ')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Av.%20Reforma%2012%2C%20Col.%20Centro%20%26%20C%C3%ADa',
    )
  })
  it('devuelve null sin domicilio', () => {
    expect(mapsSearchUrl(null)).toBeNull()
    expect(mapsSearchUrl(undefined)).toBeNull()
    expect(mapsSearchUrl('   ')).toBeNull()
  })
})
