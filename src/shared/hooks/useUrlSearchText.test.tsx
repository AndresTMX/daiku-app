// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUrlSearchText } from './useUrlSearchText'

const setup = (initialEntry = '/clientes') =>
  renderHook(
    () => ({ search: useUrlSearchText('q', 300), location: useLocation(), navigate: useNavigate() }),
    { wrapper: ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter> },
  )

describe('useUrlSearchText', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('arranca con el valor de la URL', () => {
    const { result } = setup('/clientes?q=ana')
    expect(result.current.search.text).toBe('ana')
    expect(result.current.search.debounced).toBe('ana')
  })

  it('el texto cambia al instante y la URL solo después del debounce', () => {
    const { result } = setup()
    act(() => result.current.search.setText('arb'))
    expect(result.current.search.text).toBe('arb')
    expect(result.current.location.search).toBe('')
    act(() => void vi.advanceTimersByTime(300))
    expect(result.current.location.search).toBe('?q=arb')
    expect(result.current.search.debounced).toBe('arb')
  })

  it('escribir rápido no pierde teclas aunque la URL se actualice entre medias', () => {
    const { result } = setup()
    for (const value of ['a', 'ar', 'arb']) {
      act(() => result.current.search.setText(value))
      act(() => void vi.advanceTimersByTime(100))
    }
    expect(result.current.search.text).toBe('arb')
    act(() => void vi.advanceTimersByTime(300))
    expect(result.current.search.text).toBe('arb')
    expect(result.current.location.search).toBe('?q=arb')
  })

  it('vaciar el texto quita el parámetro de la URL', () => {
    const { result } = setup('/clientes?q=ana')
    act(() => result.current.search.setText(''))
    act(() => void vi.advanceTimersByTime(300))
    expect(result.current.location.search).toBe('')
  })

  it('un cambio de URL desde fuera sincroniza el texto', () => {
    const { result } = setup('/clientes?q=ana')
    act(() => void result.current.navigate('/clientes?q=luis'))
    expect(result.current.search.text).toBe('luis')
  })
})
