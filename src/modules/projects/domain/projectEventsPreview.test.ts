import { describe, expect, it } from 'vitest'
import { filterEventsByKind, formatDuration, PREVIEW_EVENTS, splitEvents } from './projectEventsPreview'

const NOW = new Date('2026-12-07T12:00:00Z').getTime()

describe('splitEvents', () => {
  it('separa próximos (más cercano primero) y pasados (más reciente primero)', () => {
    const { upcoming, past } = splitEvents(PREVIEW_EVENTS, NOW)
    expect(upcoming.map((e) => e.id)).toEqual(['ev-3', 'ev-2', 'ev-1'])
    expect(past.map((e) => e.id)).toEqual(['ev-4', 'ev-5', 'ev-6'])
  })

  it('un evento cancelado nunca es próximo', () => {
    const future = { ...PREVIEW_EVENTS[0]!, status: 'cancelled' as const }
    expect(splitEvents([future], NOW).upcoming).toEqual([])
  })
})

describe('filterEventsByKind', () => {
  it('filtra por tipo y null deja todos', () => {
    expect(filterEventsByKind(PREVIEW_EVENTS, 'call').map((e) => e.id)).toEqual(['ev-3'])
    expect(filterEventsByKind(PREVIEW_EVENTS, null)).toHaveLength(PREVIEW_EVENTS.length)
  })
})

describe('formatDuration', () => {
  it('formatea minutos y horas', () => {
    expect(formatDuration(20)).toBe('20 min')
    expect(formatDuration(60)).toBe('1 h')
    expect(formatDuration(90)).toBe('1 h 30 min')
  })
})
