import { describe, expect, it } from 'vitest'
import { daysSince, getProjectSections, isProjectStage, projectPath } from './project'

describe('projectPath', () => {
  it('arma la ruta del proyecto y de sus secciones', () => {
    expect(projectPath('abc')).toBe('/ventas/proyectos/abc')
    expect(projectPath('abc', 'historial')).toBe('/ventas/proyectos/abc/historial')
  })
})

describe('getProjectSections', () => {
  it('lista el proceso en orden y marca como vista previa lo que aún no es real', () => {
    const sections = getProjectSections({ stage: 'prospect' })
    expect(sections.map((s) => s.label)).toEqual(['Resumen', 'Levantamientos', 'Eventos', 'Cotización', 'Archivos', 'Historial'])
    expect(sections.filter((s) => s.preview).map((s) => s.label)).toEqual(['Eventos', 'Cotización', 'Archivos'])
    expect(sections[0]?.path).toBe('')
  })
})

describe('helpers', () => {
  it('reconoce etapas válidas', () => {
    expect(isProjectStage('prospect')).toBe(true)
    expect(isProjectStage('otra')).toBe(false)
  })
  it('cuenta días completos y nunca negativos', () => {
    const now = Date.parse('2026-12-10T12:00:00Z')
    expect(daysSince('2026-12-07T12:00:00Z', now)).toBe(3)
    expect(daysSince('2026-12-11T12:00:00Z', now)).toBe(0)
  })
})
